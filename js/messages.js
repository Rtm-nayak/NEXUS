/*
 * NEXUS - Messages Script
 * Simple mockup for chat interaction.
 */

function initMessagesPage() {
  const user = Storage.getCurrentUser();
  const userId = user ? user.id : 'u1';
  const conversations = Storage.getConversations(userId);
  if (conversations.length > 0) {
    const activeId = localStorage.getItem('nexus_active_conversation_' + userId);
    const active = conversations.find(c => c.id === activeId) || conversations[0];
    openChat(active.id, active.name, false);
  }

  const search = document.getElementById('conversationSearch');
  if (search) search.addEventListener('input', event => renderInbox(event.target.value));
  document.getElementById('newConversationBtn')?.addEventListener('click', startNewConversation);
  document.getElementById('chatInput')?.addEventListener('keydown', event => {
    if (event.key === 'Enter') sendMessage();
  });
  document.getElementById('sendMsgBtn')?.addEventListener('click', sendMessage);
}

let activeConversationId = null;
let chatChannel = null;
let typingTimeout = null;
let typingStopTimer = null;

function renderInbox(searchText = '') {
  const user = Storage.getCurrentUser();
  const userId = user ? user.id : 'u1';
  const search = searchText || document.getElementById('conversationSearch')?.value || '';
  const list = document.getElementById('inboxList');
  if (!list) return;
  list.innerHTML = '';
  const conversations = Storage.getConversations(userId)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.lastMessage.toLowerCase().includes(search.toLowerCase())
  );
  conversations.forEach(c => {
    const item = document.createElement('div');
    item.className = 'conv-item' + (c.id === activeConversationId ? ' active' : '');
    item.innerHTML = `
      <div class="conv-avatar">${Storage.getInitials(c.name)}</div>
      <div class="conv-info">
        <div class="conv-name">${escapeMessageHtml(c.name)}</div>
        <div class="conv-last">${escapeMessageHtml(c.lastMessage)}</div>
      </div>
      ${c.unreadCount ? `<div class="conv-unread">${c.unreadCount}</div>` : ''}
    `;
    item.onclick = () => openChat(c.id, c.name);
    list.appendChild(item);
  });
  if (typeof updateUnreadBadge === 'function') {
    updateUnreadBadge(userId);
  }
}

function openChat(conversationId, name, isInitialLoad = false) {
  const user = Storage.getCurrentUser();
  const userId = user ? user.id : 'u1';
  activeConversationId = conversationId;
  localStorage.setItem('nexus_active_conversation_' + userId, conversationId);

  Storage.markConversationRead(userId, name);
  renderInbox();
  subscribeToChatSync(userId);

  document.getElementById('chatEmpty').style.display = 'none';
  document.getElementById('chatHeader').style.display = 'flex';
  document.getElementById('chatMessages').style.display = 'flex';
  document.getElementById('chatInputArea').style.display = 'flex';

  document.getElementById('chatName').textContent = name;
  document.getElementById('chatAv').textContent = Storage.getInitials(name);

  const msgs = document.getElementById('chatMessages');
  const history = Storage.getMessages(userId, conversationId);
  msgs.innerHTML = history.map(renderMessage).join('');
  msgs.scrollTop = msgs.scrollHeight;
}

function renderMessage(message) {
  const time = new Date(message.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return `<div class="msg-bubble ${message.sender === 'out' ? 'msg-out' : 'msg-in'}">${escapeMessageHtml(message.text)}<span class="msg-meta">${time}${message.sender === 'out' ? ' · Sent' : ''}</span></div>`;
}

function sendMessage() {
  const input = document.getElementById('chatInput');
  const txt = input.value.trim();
  if (!txt || !activeConversationId) return;
  const user = Storage.getCurrentUser();
  const message = Storage.sendMessage(user.id, activeConversationId, txt);
  const msgs = document.getElementById('chatMessages');
  msgs.insertAdjacentHTML('beforeend', renderMessage(message));
  msgs.scrollTop = msgs.scrollHeight;
  input.value = '';
  renderInbox();
  broadcastChatEvent({
    type: 'message',
    conversationId: activeConversationId,
    message
  });
  broadcastTyping(false);
}

function startNewConversation() {
  const user = Storage.getCurrentUser();
  const target = Storage.getNetworkUsers().find(person => person.id !== user.id);
  if (!target) return;
  const conversation = {
    id: 'chat_' + target.id,
    name: target.name,
    unreadCount: 0,
    lastMessage: 'Start a conversation'
  };
  Storage.addConversation(user.id, conversation);
  openChat(conversation.id, conversation.name);
}

function escapeMessageHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function subscribeToChatSync(userId) {
  if ('BroadcastChannel' in window) {
    if (!chatChannel) {
      chatChannel = new BroadcastChannel('nexus-chat-' + userId);
      chatChannel.addEventListener('message', event => handleChatSync(event.data, userId));
    }
  }
  if (!window.chatStorageListener) {
    window.chatStorageListener = event => {
      if (!event.key) return;
      if (event.key === 'nexus_conversations_' + userId) renderInbox();
      if (activeConversationId && event.key === 'nexus_messages_' + userId + '_' + activeConversationId) {
        renderActiveMessages(userId);
      }
    };
    window.addEventListener('storage', window.chatStorageListener);
  }
}

function broadcastChatEvent(data) {
  if (chatChannel) chatChannel.postMessage(data);
}

function handleChatSync(data, userId) {
  if (!data || !data.type) return;
  renderInbox();
  if (data.type === 'message' && data.conversationId === activeConversationId) {
    renderActiveMessages(userId);
  }
  if (data.type === 'typing' && data.conversationId === activeConversationId) {
    const typing = document.getElementById('chatTyping');
    typing.textContent = data.isTyping ? 'Activity in another tab…' : '';
    clearTimeout(typingTimeout);
    if (data.isTyping) typingTimeout = setTimeout(() => { typing.textContent = ''; }, 2500);
  }
}

function renderActiveMessages(userId) {
  const msgs = document.getElementById('chatMessages');
  if (!msgs || !activeConversationId) return;
  const wasAtBottom = msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 60;
  msgs.innerHTML = Storage.getMessages(userId, activeConversationId).map(renderMessage).join('');
  if (wasAtBottom) msgs.scrollTop = msgs.scrollHeight;
}

function broadcastTyping(isTyping) {
  if (!activeConversationId) return;
  broadcastChatEvent({ type: 'typing', conversationId: activeConversationId, isTyping });
}

document.getElementById('chatInput')?.addEventListener('input', () => {
  if (!activeConversationId) return;
  broadcastTyping(true);
  clearTimeout(typingStopTimer);
  typingStopTimer = setTimeout(() => broadcastTyping(false), 900);
});
