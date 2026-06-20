/* ============== APP.JS - Teacher Management System ============== */

// ============== DATA MANAGEMENT ==============
const STORAGE_KEY = 'tms_teachers';
const USERS_KEY = 'tms_users';
const SESSION_KEY = 'tms_logged_in';
const ROLE_KEY = 'tms_role';

function getTeachers() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveTeachers(teachers) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(teachers));
}

function addTeacher(data) {
  const teachers = getTeachers();
  const newId = teachers.length === 0 ? 1 : Math.max(...teachers.map(t => t.id)) + 1;
  data.id = newId;
  teachers.push(data);
  saveTeachers(teachers);
  return data;
}

function updateTeacher(id, data) {
  let teachers = getTeachers();
  teachers = teachers.map(t => t.id == id ? { ...t, ...data, id: t.id } : t);
  saveTeachers(teachers);
}

function deleteTeacherFromDB(id) {
  let teachers = getTeachers();
  teachers = teachers.filter(t => t.id != id);
  saveTeachers(teachers);
}

// ============== USER MANAGEMENT ==============
function getUsers() {
  try {
    const data = localStorage.getItem(USERS_KEY);
    if (data) return JSON.parse(data);
    const defaults = [
      { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Admin User', email: 'admin@school.edu', created: new Date().toISOString() },
      { id: 2, username: 'teacher', password: 'teacher123', role: 'teacher', name: 'Demo Teacher', email: 'teacher@school.edu', created: new Date().toISOString() }
    ];
    saveUsers(defaults);
    return defaults;
  } catch (e) {
    return [
      { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Admin User', email: 'admin@school.edu', created: new Date().toISOString() },
      { id: 2, username: 'teacher', password: 'teacher123', role: 'teacher', name: 'Demo Teacher', email: 'teacher@school.edu', created: new Date().toISOString() }
    ];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function addUser(data) {
  const users = getUsers();
  const newId = users.length === 0 ? 1 : Math.max(...users.map(u => u.id)) + 1;
  data.id = newId;
  data.created = new Date().toISOString();
  users.push(data);
  saveUsers(users);
  return data;
}

function updateUser(id, data) {
  let users = getUsers();
  users = users.map(u => u.id == id ? { ...u, ...data, id: u.id } : u);
  saveUsers(users);
}

function deleteUserFromDB(id) {
  let users = getUsers();
  users = users.filter(u => u.id != id);
  saveUsers(users);
}

// ============== AUTHENTICATION ==============
function isLoggedIn() {
  return sessionStorage.getItem(SESSION_KEY) === 'true';
}

function getCurrentUser() {
  const users = getUsers();
  const username = sessionStorage.getItem('tms_username');
  if (!username) return null;
  return users.find(u => u.username === username) || null;
}

function getCurrentRole() {
  return sessionStorage.getItem(ROLE_KEY) || 'admin';
}

function login(username, password) {
  const users = getUsers();
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    sessionStorage.setItem(SESSION_KEY, 'true');
    sessionStorage.setItem('tms_username', user.username);
    sessionStorage.setItem(ROLE_KEY, user.role);
    return true;
  }
  return false;
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem('tms_username');
  sessionStorage.removeItem(ROLE_KEY);
  window.location.href = 'index.html';
}

// ============== ROUTING GUARD ==============
function checkAuth() {
  if (!isLoggedIn()) {
    window.location.href = 'index.html';
  }
}

// ============== UI HELPERS ==============
function togglePassword() {
  const input = document.getElementById('password');
  const text = document.getElementById('toggleText');
  if (input.type === 'password') {
    input.type = 'text';
    text.textContent = 'Hide';
  } else {
    input.type = 'password';
    text.textContent = 'Show';
  }
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function showMessage(msg, type = 'success') {
  const div = document.createElement('div');
  div.className = `login-message ${type}`;
  div.style.display = 'flex';
  div.innerHTML = `<span>${type === 'success' ? '✓' : '✗'}</span> ${msg}`;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 3000);
}

// ============== LOGIN FORM ==============
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  
  if (!username || !password) {
    showMessage('Please enter both username and password', 'error');
    return;
  }

  const rememberMe = document.getElementById('rememberMe').checked;
  if (rememberMe) {
    localStorage.setItem('tms_remember_username', username);
  } else {
    localStorage.removeItem('tms_remember_username');
  }

  if (login(username, password)) {
    const user = getCurrentUser();
    showMessage(`Welcome back, ${user ? user.name : 'User'}!`, 'success');
    setTimeout(() => {
      if (user && user.role === 'teacher') {
        window.location.href = 'teacher-dashboard.html';
      } else {
        window.location.href = 'dashboard.html';
      }
    }, 800);
  } else {
    showMessage('Invalid credentials', 'error');
  }
});

// Load remembered username on login page
window.addEventListener('DOMContentLoaded', () => {
  localStorage.removeItem('tms_teachers');
  const remembered = localStorage.getItem('tms_remember_username');
  if (remembered && document.getElementById('username')) {
    document.getElementById('username').value = remembered;
  }
});

// ============== EXTRAS ==============
window.toggleSidebar = toggleSidebar;
window.togglePassword = togglePassword;
window.logout = logout;
window.getTeachers = getTeachers;
window.saveTeachers = saveTeachers;
window.addTeacher = addTeacher;
window.updateTeacher = updateTeacher;
window.deleteTeacherFromDB = deleteTeacherFromDB;
window.getUsers = getUsers;
window.saveUsers = saveUsers;
window.addUser = addUser;
window.updateUser = updateUser;
window.deleteUserFromDB = deleteUserFromDB;
window.getCurrentUser = getCurrentUser;
window.getCurrentRole = getCurrentRole;
window.isLoggedIn = isLoggedIn;
