const BASE_URL = 'http://localhost:3000/api';
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login');
const registerForm = document.getElementById('register');
const profile = document.getElementById('profile');
const msg = document.getElementById('msg');

tabLogin.addEventListener('click', () => switchTab('login'));
tabRegister.addEventListener('click', () => switchTab('register'));

function switchTab(tab) {
  const isLogin = tab === 'login';
  tabLogin.classList.toggle('active', isLogin);
  tabRegister.classList.toggle('active', !isLogin);
  loginForm.classList.toggle('active', isLogin);
  registerForm.classList.toggle('active', !isLogin);
  msg.textContent = '';
}

function showMessage(text, ok = true) {
  msg.textContent = text;
  msg.style.color = ok ? '#065f46' : '#b91c1c';
}

// LOGIN
document.getElementById('btn-login').addEventListener('click', async () => {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value.trim();
  if (!username || !password) return showMessage('Please fill all fields', false);

  try {
    const res = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('token', data.token);
      showProfile(data.user || { username });
    } else showMessage(data.error || 'Login failed', false);
  } catch (err) {
    showMessage('Network error: ' + err.message, false);
  }
});

// REGISTER
document.getElementById('btn-register').addEventListener('click', async () => {
  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value.trim();
  if (!username || !email || !password) return showMessage('Please fill all fields', false);

  try {
    const res = await fetch(`${BASE_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    const data = await res.json();
    if (res.ok) {
      showMessage('Account created — please login', true);
      switchTab('login');
    } else showMessage(data.error || 'Registration failed', false);
  } catch (err) {
    showMessage('Network error: ' + err.message, false);
  }
});

// PROFILE
function showProfile(user) {
  document.getElementById('profile-name').textContent = user.username || 'User';
  document.getElementById('avatar').textContent = (user.username || 'U').charAt(0).toUpperCase();
  document.getElementById('member-since').textContent = new Date().getFullYear();

  loginForm.classList.remove('active');
  registerForm.classList.remove('active');
  profile.style.display = 'block';
  tabLogin.style.display = 'none';
  tabRegister.style.display = 'none';
}

// LOGOUT
document.getElementById('btn-logout').addEventListener('click', () => {
  localStorage.removeItem('token');
  profile.style.display = 'none';
  switchTab('login');
  tabLogin.style.display = 'inline-block';
  tabRegister.style.display = 'inline-block';
});

// AUTO LOAD PROFILE
(async function tryLoad() {
  const token = localStorage.getItem('token');
  if (!token) return;
  try {
    const res = await fetch(`${BASE_URL}/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const d = await res.json();
      showProfile(d.user || { username: 'Member' });
    }
  } catch (e) {}
})();
