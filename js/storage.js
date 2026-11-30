/*
 * NEXUS - Storage Mockup
 * Mocks local DB access for users and messages.
 */

class Storage {
  static getCurrentUser() {
    if (localStorage.getItem('nexus_logged_in') !== '1') return null;
    return JSON.parse(localStorage.getItem('nexus_user')) || null;
  }
  static setCurrentUser(user) {
    localStorage.setItem('nexus_user', JSON.stringify(user));
    localStorage.setItem('nexus_logged_in', '1');
  }
  static logout() {
    localStorage.removeItem('nexus_user');
    localStorage.removeItem('nexus_logged_in');
  }
  static registerUser(name, email, role, password) {
    const users = JSON.parse(localStorage.getItem('nexus_users_db')) || [];
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) return false;
    const newUser = { id: 'u' + Date.now(), name, email, role, password, trustScore: 10, bio: '', tags: [] };
    users.push(newUser);
    localStorage.setItem('nexus_users_db', JSON.stringify(users));
    this.setCurrentUser(newUser);
    return true;
  }
  static loginUser(email, password) {
    const users = JSON.parse(localStorage.getItem('nexus_users_db')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      this.setCurrentUser(user);
      return true;
    }
    // Fallback for demonstration
    if (email.toLowerCase() === 'name@example.com' && password.length > 0) {
        this.setCurrentUser({ id: 'u1', name: 'Alaric Walker', role: 'Developer', trustScore: 78, bio: '', tags: [] });
        return true;
    }
    return false;
  }
  static updateProfile(userId, newData) {
    const users = JSON.parse(localStorage.getItem('nexus_users_db')) || [];
    const index = users.findIndex(u => u.id === userId);
    let updatedUser;

    if (index !== -1) {
      users[index] = { ...users[index], ...newData };
      updatedUser = users[index];
      localStorage.setItem('nexus_users_db', JSON.stringify(users));
    } else {
      // Allow modifying the fallback mock user for demo purposes
      let cur = this.getCurrentUser();
      updatedUser = { ...cur, ...newData };
    }

    if (this.getCurrentUser().id === userId) {
      this.setCurrentUser(updatedUser);
    }
    return updatedUser;
  }
  static getNetworkUsers() {
    const users = JSON.parse(localStorage.getItem('nexus_users_db')) || [];
    const mockUsers = [
      { id: 'm1', name: 'Rohan Verma', role: 'Digital Marketing', trustScore: 85, color: 'av-purple', bio: 'Looking for technical co-founders to help build marketing automation tools for small businesses.', tags: ['Marketing', 'SEO'] },
      { id: 'm2', name: 'Priya Sharma', role: 'Startup Founder', trustScore: 78, color: 'av-red', bio: 'Building an EdTech startup. Looking for a technical co-founder passionate about education.', tags: ['Product Mgmt', 'EdTech'] }
    ];

    return [
      ...users,
      ...mockUsers
    ];
  }
  static sendConnection(userId, target) {
    const outgoing = JSON.parse(localStorage.getItem('nexus_connections_outgoing_' + userId)) || [];
    if (!outgoing.find(item => item.id === target.id)) {
      outgoing.push({ id: target.id, name: target.name, status: 'pending', createdAt: Date.now() });
      localStorage.setItem('nexus_connections_outgoing_' + userId, JSON.stringify(outgoing));
    }
    const incoming = JSON.parse(localStorage.getItem('nexus_connections_incoming_' + target.id)) || [];
    if (!incoming.find(item => item.id === userId)) {
      incoming.push({ id: userId, name: this.getCurrentUser().name, status: 'pending', createdAt: Date.now() });
      localStorage.setItem('nexus_connections_incoming_' + target.id, JSON.stringify(incoming));
    }
  }
  static getConnectionStatus(userId, targetId) {
    const outgoing = JSON.parse(localStorage.getItem('nexus_connections_outgoing_' + userId)) || [];
    const sent = outgoing.find(item => item.id === targetId);
    if (sent) return sent.status;
    const incoming = JSON.parse(localStorage.getItem('nexus_connections_incoming_' + userId)) || [];
    const received = incoming.find(item => item.id === targetId);
    if (received) return received.status === 'accepted' ? 'accepted' : 'incoming';
    return 'none';
  }
  static acceptConnection(userId, requesterId) {
    const incoming = JSON.parse(localStorage.getItem('nexus_connections_incoming_' + userId)) || [];
    const request = incoming.find(item => item.id === requesterId);
    if (request) request.status = 'accepted';
    localStorage.setItem('nexus_connections_incoming_' + userId, JSON.stringify(incoming));

    const requesterOutgoing = JSON.parse(localStorage.getItem('nexus_connections_outgoing_' + requesterId)) || [];
    const outgoingRequest = requesterOutgoing.find(item => item.id === userId);
    if (outgoingRequest) outgoingRequest.status = 'accepted';
    localStorage.setItem('nexus_connections_outgoing_' + requesterId, JSON.stringify(requesterOutgoing));
  }
  static getIncomingConnections(userId) {
    return JSON.parse(localStorage.getItem('nexus_connections_incoming_' + userId)) || [];
  }
  static getGoals() {
    const stored = JSON.parse(localStorage.getItem('nexus_goals')) || [];
    const defaults = [
      { id: 'g1', authorId: 'm1', authorName: 'Rohan Verma', role: 'Digital Marketing', title: 'Launch an SEO Automation Tool', description: 'I have the marketing knowledge and client base, but need technical co-founders to help build the MVP.', needs: ['Developer', 'UI Designer'], color: 'av-purple' },
      { id: 'g2', authorId: 'm2', authorName: 'Priya Sharma', role: 'Startup Founder', title: 'EdTech Mobile App MVP', description: 'Building an interactive learning app for high school students. Seeking experienced React Native devs.', needs: ['Mobile Dev'], color: 'av-red' }
    ];
    return [...stored, ...defaults];
  }
  static addGoal(goal) {
    const stored = JSON.parse(localStorage.getItem('nexus_goals')) || [];
    stored.unshift(goal);
    localStorage.setItem('nexus_goals', JSON.stringify(stored));
  }
  static offerForGoal(goalId, userId) {
    const offers = JSON.parse(localStorage.getItem('nexus_goal_offers_' + goalId)) || [];
    if (!offers.includes(userId)) {
      offers.push(userId);
      localStorage.setItem('nexus_goal_offers_' + goalId, JSON.stringify(offers));
    }
  }
  static getGoalOffers(goalId) {
    return JSON.parse(localStorage.getItem('nexus_goal_offers_' + goalId)) || [];
  }
  static getInitials(name) {
    if(!name) return '?';
    return name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
  }
  static getConversations(userId) {
    let convs = JSON.parse(localStorage.getItem('nexus_conversations_' + userId));
    if (!convs) {
      convs = [
        { id: 'c1', name: 'John Doe', unreadCount: 2, lastMessage: 'See you tomorrow!' },
        { id: 'c2', name: 'Emily Clark', unreadCount: 0, lastMessage: 'Thanks for the code.' }
      ];
      localStorage.setItem('nexus_conversations_' + userId, JSON.stringify(convs));
    }
    return convs;
  }
  static markConversationRead(userId, name) {
    let convs = this.getConversations(userId);
    const c = convs.find(c => c.name === name);
    if (c && c.unreadCount > 0) {
      c.unreadCount = 0;
      localStorage.setItem('nexus_conversations_' + userId, JSON.stringify(convs));
    }
  }
  static addConversation(userId, conversation) {
    const convs = this.getConversations(userId);
    if (!convs.find(c => c.id === conversation.id)) {
      convs.unshift(conversation);
      localStorage.setItem('nexus_conversations_' + userId, JSON.stringify(convs));
    }
  }
  static getMessages(userId, conversationId) {
    const stored = JSON.parse(localStorage.getItem('nexus_messages_' + userId + '_' + conversationId));
    if (stored) return stored;
    if (conversationId === 'c1') {
      return [
        { sender: 'in', text: "Hey, saw your profile. I'd love to connect!", at: Date.now() - 3600000 },
        { sender: 'out', text: "Hi! Thanks for reaching out. Let's chat.", at: Date.now() - 3500000 }
      ];
    }
    if (conversationId === 'c2') {
      return [{ sender: 'in', text: 'Thanks for the code.', at: Date.now() - 7200000 }];
    }
    return [];
  }
  static sendMessage(userId, conversationId, text) {
    const message = { id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2), sender: 'out', text, at: Date.now() };
    const messages = this.getMessages(userId, conversationId);
    messages.push(message);
    localStorage.setItem('nexus_messages_' + userId + '_' + conversationId, JSON.stringify(messages));

    const convs = this.getConversations(userId);
    const conversation = convs.find(c => c.id === conversationId);
    if (conversation) {
      conversation.lastMessage = text;
      conversation.updatedAt = message.at;
      conversation.unreadCount = 0;
      localStorage.setItem('nexus_conversations_' + userId, JSON.stringify(convs));
    }
    return message;
  }
}
