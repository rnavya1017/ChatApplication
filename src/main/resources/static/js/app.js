/**
 * NammaChat - Real-time Chat Application
 * JavaScript Client for WebSocket Communication
 */

// Global State
const state = {
    username: null,
    currentRoom: null,
    stompClient: null,
    connected: false,
    rooms: [],
    users: new Set()
};

// Color palette for user avatars
const avatarColors = [
    'linear-gradient(135deg, #667eea, #764ba2)',
    'linear-gradient(135deg, #f093fb, #f5576c)',
    'linear-gradient(135deg, #4facfe, #00f2fe)',
    'linear-gradient(135deg, #43e97b, #38f9d7)',
    'linear-gradient(135deg, #fa709a, #fee140)',
    'linear-gradient(135deg, #a8edea, #fed6e3)',
    'linear-gradient(135deg, #ff9a9e, #fecfef)',
    'linear-gradient(135deg, #ffecd2, #fcb69f)'
];

// Get consistent color for username
function getAvatarColor(username) {
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
        hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    return avatarColors[Math.abs(hash) % avatarColors.length];
}

// DOM Elements
const loginPage = document.getElementById('login-page');
const roomPage = document.getElementById('room-page');
const chatPage = document.getElementById('chat-page');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const usernameDisplay = document.getElementById('username-display');
const userAvatar = document.getElementById('user-avatar');
const roomsGrid = document.getElementById('rooms-grid');
const logoutBtn = document.getElementById('logout-btn');
const backToRoomsBtn = document.getElementById('back-to-rooms');
const currentRoomName = document.getElementById('current-room-name');
const currentRoomDesc = document.getElementById('current-room-description');
const chatMessages = document.getElementById('chat-messages');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const usersList = document.getElementById('users-list');
const userCount = document.getElementById('user-count');
const emojiBtn = document.getElementById('emoji-btn');
const emojiPicker = document.getElementById('emoji-picker');
const toastContainer = document.getElementById('toast-container');

// Initialize
document.addEventListener('DOMContentLoaded', init);

function init() {
    setupEventListeners();
    checkStoredSession();
}

function setupEventListeners() {
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
    backToRoomsBtn.addEventListener('click', leaveRoom);
    messageForm.addEventListener('submit', handleSendMessage);
    emojiBtn.addEventListener('click', toggleEmojiPicker);

    // Emoji picker
    document.querySelectorAll('.emoji-item').forEach(btn => {
        btn.addEventListener('click', () => {
            messageInput.value += btn.textContent;
            messageInput.focus();
            emojiPicker.classList.remove('active');
        });
    });

    // Close emoji picker on outside click
    document.addEventListener('click', (e) => {
        if (!emojiBtn.contains(e.target) && !emojiPicker.contains(e.target)) {
            emojiPicker.classList.remove('active');
        }
    });

    // Enter to send message
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e);
        }
    });
}

function checkStoredSession() {
    const storedUsername = sessionStorage.getItem('chatUsername');
    if (storedUsername) {
        state.username = storedUsername;
        showRoomSelection();
    }
}

// Page Navigation
function showPage(page) {
    [loginPage, roomPage, chatPage].forEach(p => p.classList.remove('active'));
    page.classList.add('active');
}

function showRoomSelection() {
    usernameDisplay.textContent = state.username;
    userAvatar.textContent = state.username.charAt(0).toUpperCase();
    userAvatar.style.background = getAvatarColor(state.username);
    loadRooms();
    showPage(roomPage);
}

// Login Handler
function handleLogin(e) {
    e.preventDefault();
    const username = usernameInput.value.trim();

    if (!username) {
        showToast('Please enter your name', 'error');
        return;
    }

    if (username.length < 2) {
        showToast('Name must be at least 2 characters', 'error');
        return;
    }

    state.username = username;
    sessionStorage.setItem('chatUsername', username);
    showToast(`Welcome, ${username}!`, 'success');
    showRoomSelection();
}

function handleLogout() {
    if (state.connected) {
        disconnect();
    }
    state.username = null;
    state.currentRoom = null;
    sessionStorage.removeItem('chatUsername');
    usernameInput.value = '';
    showPage(loginPage);
    showToast('Logged out successfully', 'info');
}

// Load Available Rooms
async function loadRooms() {
    try {
        const response = await fetch('/api/rooms');
        state.rooms = await response.json();
        renderRooms();
    } catch (error) {
        console.error('Failed to load rooms:', error);
        showToast('Failed to load rooms', 'error');
    }
}

function renderRooms() {
    roomsGrid.innerHTML = state.rooms.map(room => `
        <div class="room-card" data-room-id="${room.id}" onclick="joinRoom('${room.id}')">
            <div class="room-icon">${room.name.split(' ')[0]}</div>
            <h3 class="room-name">${room.name.substring(room.name.indexOf(' ') + 1)}</h3>
            <p class="room-description">${room.description}</p>
            <div class="room-meta">
                <div class="online-dot"></div>
                <span>${room.userCount || 0} online</span>
            </div>
        </div>
    `).join('');
}

// Join Room
function joinRoom(roomId) {
    const room = state.rooms.find(r => r.id === roomId);
    if (!room) return;

    state.currentRoom = room;
    currentRoomName.textContent = room.name;
    currentRoomDesc.textContent = room.description;

    // Clear previous messages
    chatMessages.innerHTML = `
        <div class="welcome-message">
            <div class="welcome-icon">💬</div>
            <h3>Welcome to ${room.name}!</h3>
            <p>Start a conversation with other users in this room.</p>
        </div>
    `;

    showPage(chatPage);
    connectToRoom(roomId);
}

// Leave Room
function leaveRoom() {
    if (state.connected && state.currentRoom) {
        sendLeaveMessage();
        disconnect();
    }
    state.currentRoom = null;
    state.users.clear();
    loadRooms();
    showPage(roomPage);
}

// WebSocket Connection
function connectToRoom(roomId) {
    const socket = new SockJS('/ws');
    state.stompClient = Stomp.over(socket);
    state.stompClient.debug = null; // Disable debug logs

    state.stompClient.connect({}, () => {
        state.connected = true;

        // Subscribe to room messages
        state.stompClient.subscribe(`/topic/room/${roomId}`, onMessageReceived);

        // Subscribe to user updates
        state.stompClient.subscribe(`/topic/room/${roomId}/users`, onUsersUpdate);

        // Send join message
        sendJoinMessage();

        showToast('Connected to room', 'success');
    }, onError);
}

function disconnect() {
    if (state.stompClient) {
        state.stompClient.disconnect();
        state.stompClient = null;
    }
    state.connected = false;
}

function onError(error) {
    console.error('WebSocket error:', error);
    showToast('Connection error. Please try again.', 'error');
    state.connected = false;
}

// Send Messages
function sendJoinMessage() {
    if (!state.stompClient || !state.currentRoom) return;

    const message = {
        type: 'JOIN',
        sender: state.username,
        roomId: state.currentRoom.id
    };

    state.stompClient.send(`/app/chat/${state.currentRoom.id}/addUser`, {}, JSON.stringify(message));
}

function sendLeaveMessage() {
    if (!state.stompClient || !state.currentRoom) return;

    const message = {
        type: 'LEAVE',
        sender: state.username,
        roomId: state.currentRoom.id
    };

    state.stompClient.send(`/app/chat/${state.currentRoom.id}/leaveUser`, {}, JSON.stringify(message));
}

function handleSendMessage(e) {
    e.preventDefault();
    const content = messageInput.value.trim();

    if (!content || !state.connected) return;

    const message = {
        type: 'CHAT',
        content: content,
        sender: state.username,
        roomId: state.currentRoom.id
    };

    state.stompClient.send(`/app/chat/${state.currentRoom.id}/sendMessage`, {}, JSON.stringify(message));
    messageInput.value = '';
}

// Receive Messages
function onMessageReceived(payload) {
    const message = JSON.parse(payload.body);
    displayMessage(message);
}

function onUsersUpdate(payload) {
    const room = JSON.parse(payload.body);
    updateUsersList(room.users);
}

function displayMessage(message) {
    // Remove welcome message if exists
    const welcomeMsg = chatMessages.querySelector('.welcome-message');
    if (welcomeMsg) welcomeMsg.remove();

    const messageElement = document.createElement('div');

    if (message.type === 'JOIN') {
        messageElement.className = 'system-message join';
        messageElement.textContent = `${message.sender} joined the chat`;
        state.users.add(message.sender);
    } else if (message.type === 'LEAVE') {
        messageElement.className = 'system-message leave';
        messageElement.textContent = `${message.sender} left the chat`;
        state.users.delete(message.sender);
    } else {
        const isSent = message.sender === state.username;
        messageElement.className = `message ${isSent ? 'sent' : ''}`;

        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        messageElement.innerHTML = `
            <div class="message-avatar" style="background: ${getAvatarColor(message.sender)}">
                ${message.sender.charAt(0).toUpperCase()}
            </div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-sender">${message.sender}</span>
                    <span class="message-time">${time}</span>
                </div>
                <div class="message-body">${escapeHtml(message.content)}</div>
            </div>
        `;
    }

    chatMessages.appendChild(messageElement);
    scrollToBottom();
}

function updateUsersList(users) {
    state.users = new Set(users);
    userCount.textContent = users.length;

    usersList.innerHTML = users.map(user => `
        <li class="user-item">
            <div class="user-item-avatar" style="background: ${getAvatarColor(user)}">
                ${user.charAt(0).toUpperCase()}
            </div>
            <span class="user-item-name">${user}${user === state.username ? ' (You)' : ''}</span>
            <div class="user-item-status"></div>
        </li>
    `).join('');
}

// Utility Functions
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function toggleEmojiPicker() {
    emojiPicker.classList.toggle('active');
}

// Toast Notifications
function showToast(message, type = 'info') {
    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Make joinRoom globally accessible
window.joinRoom = joinRoom;
