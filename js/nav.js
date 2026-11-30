/*
 * NEXUS - Nav Script
 * Initializes the dropdown behavior and dynamic UI on the navbar.
 */

const AVATAR_COLORS_NAV = ['av-blue','av-green','av-gold','av-purple','av-red'];

function initNav() {
  const user = Storage.getCurrentUser();
  if (!user) {
    window.location.href = '../index.html';
    return;
  }

  const navName = document.getElementById('navUserName');
  const navAv = document.getElementById('navAvatar');
  if (navName) navName.textContent = user.name.split(' ')[0];
  if (navAv) {
    const idx = (user.name.charCodeAt(0) + (user.name.charCodeAt(1) || 0)) % 5;
    navAv.textContent = Storage.getInitials(user.name);
    navAv.className = `nav-avatar ${AVATAR_COLORS_NAV[idx]}`;
  }

  updateUnreadBadge(user.id);

  const navUserDropdown = document.getElementById('navUserDropdown');
  if (navUserDropdown) {
    navUserDropdown.addEventListener('click', (e) => {
      e.stopPropagation();
      navUserDropdown.classList.toggle('dropdown-open');
    });
    document.addEventListener('click', (e) => {
      if (!navUserDropdown.contains(e.target)) {
        navUserDropdown.classList.remove('dropdown-open');
      }
    });
  }
}

function updateUnreadBadge(userId) {
  const badge = document.getElementById('msgBadge');
  if (!badge) return;
  const conversations = Storage.getConversations(userId);
  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  if (totalUnread === 0) {
    badge.style.display = 'none';
  } else {
    badge.style.display = 'inline-flex';
    badge.textContent = totalUnread > 9 ? '9+' : totalUnread;
  }
}

function handleLogout() {
  Storage.logout();
  window.location.href = '../index.html';
}

function showToast(message, type = 'success') {
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  const toast = document.createElement('div');
  toast.className = 'toast toast-' + type;
  toast.textContent = message;
  stack.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}
