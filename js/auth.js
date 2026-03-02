// ==============================
// AUTH.JS — Authentication Logic
// ==============================

// ---- DEMO ACCOUNTS (pre-loaded) ----
const DEMO_USERS = [
  {
    id: 1,
    name: 'Demo User',
    firstName: 'Demo',
    lastName: 'User',
    email: 'demo@luxe.com',
    password: 'demo1234',
    role: 'user',
    avatar: '👤',
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    name: 'Admin User',
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@luxe.com',
    password: 'admin1234',
    role: 'admin',
    avatar: '👑',
    createdAt: new Date().toISOString()
  }
];

// Load demo users into localStorage if not already there
if (!localStorage.getItem('users')) {
  localStorage.setItem('users', JSON.stringify(DEMO_USERS));
}

// ==============================
// TAB SWITCHING
// ==============================
function showTab(tab) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerFormWrap');
  const tabs = document.querySelectorAll('.auth-tab');

  if (tab === 'login') {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    tabs[0].classList.add('active');
    tabs[1].classList.remove('active');
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    tabs[0].classList.remove('active');
    tabs[1].classList.add('active');
  }
}

// ==============================
// FILL DEMO CREDENTIALS
// ==============================
function fillDemo(type) {
  if (type === 'user') {
    document.getElementById('loginEmail').value = 'demo@luxe.com';
    document.getElementById('loginPassword').value = 'demo1234';
  } else {
    document.getElementById('loginEmail').value = 'admin@luxe.com';
    document.getElementById('loginPassword').value = 'admin1234';
  }
  showToast('✅ Demo credentials filled! Click Sign In.');
}

// ==============================
// TOGGLE PASSWORD VISIBILITY
// ==============================
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';
  } else {
    input.type = 'password';
    btn.textContent = '👁️';
  }
}

// ==============================
// FORM VALIDATION HELPERS
// ==============================
function showError(fieldId, message) {
  const errorEl = document.getElementById(fieldId + 'Error');
  const inputEl = document.getElementById(fieldId);
  if (errorEl) errorEl.textContent = message;
  if (inputEl) inputEl.classList.add('error');
}

function clearError(fieldId) {
  const errorEl = document.getElementById(fieldId + 'Error');
  const inputEl = document.getElementById(fieldId);
  if (errorEl) errorEl.textContent = '';
  if (inputEl) {
    inputEl.classList.remove('error');
    inputEl.classList.add('success');
  }
}

function clearAllErrors() {
  document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
  document.querySelectorAll('.form-input').forEach(el => {
    el.classList.remove('error', 'success');
  });
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
  return password.length >= 8;
}

// ==============================
// PASSWORD STRENGTH CHECKER
// ==============================
const regPasswordInput = document.getElementById('regPassword');
if (regPasswordInput) {
  regPasswordInput.addEventListener('input', (e) => {
    const password = e.target.value;
    const fill = document.getElementById('strengthFill');
    const label = document.getElementById('strengthLabel');

    if (!password) {
      fill.style.width = '0%';
      label.textContent = '';
      return;
    }

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    const levels = [
      { width: '25%', color: '#e05252', text: 'Weak' },
      { width: '50%', color: '#f0a500', text: 'Fair' },
      { width: '75%', color: '#4a9eff', text: 'Good' },
      { width: '100%', color: '#52c88a', text: 'Strong' },
    ];

    const level = levels[strength - 1] || levels[0];
    fill.style.width = level.width;
    fill.style.background = level.color;
    label.textContent = level.text;
    label.style.color = level.color;
  });
}

// ==============================
// LOGIN HANDLER
// ==============================
function handleLogin() {
  clearAllErrors();

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  let isValid = true;

  // Validate email
  if (!email) {
    showError('loginEmail', '⚠️ Email is required');
    isValid = false;
  } else if (!validateEmail(email)) {
    showError('loginEmail', '⚠️ Please enter a valid email');
    isValid = false;
  } else {
    clearError('loginEmail');
  }

  // Validate password
  if (!password) {
    showError('loginPassword', '⚠️ Password is required');
    isValid = false;
  } else {
    clearError('loginPassword');
  }

  if (!isValid) return;

  // Check credentials against stored users
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(u =>
    u.email.toLowerCase() === email.toLowerCase() &&
    u.password === password
  );

  if (!user) {
    showError('loginEmail', '❌ Invalid email or password');
    showError('loginPassword', '❌ Invalid email or password');
    showToast('❌ Login failed. Check your credentials.', 'error');
    return;
  }

  // Save logged in user (without password!)
  const { password: _, ...safeUser } = user;
  localStorage.setItem('currentUser', JSON.stringify(safeUser));

  showToast(`🎉 Welcome back, ${user.firstName}!`);

  // Redirect based on role
  setTimeout(() => {
    if (user.role === 'admin') {
      window.location.href = 'admin.html';
    } else {
      window.location.href = 'index.html';
    }
  }, 1200);
}

// ==============================
// REGISTER HANDLER
// ==============================
function handleRegister() {
  clearAllErrors();

  const firstName = document.getElementById('regFirstName').value.trim();
  const lastName  = document.getElementById('regLastName').value.trim();
  const email     = document.getElementById('regEmail').value.trim();
  const password  = document.getElementById('regPassword').value;
  const confirm   = document.getElementById('regConfirm').value;
  const agreed    = document.getElementById('agreeTerms').checked;

  let isValid = true;

  // Validate first name
  if (!firstName) {
    showError('regFirstName', '⚠️ First name is required');
    isValid = false;
  } else {
    clearError('regFirstName');
  }

  // Validate email
  if (!email) {
    showError('regEmail', '⚠️ Email is required');
    isValid = false;
  } else if (!validateEmail(email)) {
    showError('regEmail', '⚠️ Please enter a valid email');
    isValid = false;
  } else {
    // Check if email already exists
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      showError('regEmail', '❌ This email is already registered');
      isValid = false;
    } else {
      clearError('regEmail');
    }
  }

  // Validate password
  if (!password) {
    showError('regPassword', '⚠️ Password is required');
    isValid = false;
  } else if (!validatePassword(password)) {
    showError('regPassword', '⚠️ Password must be at least 8 characters');
    isValid = false;
  } else {
    clearError('regPassword');
  }

  // Validate confirm password
  if (!confirm) {
    showError('regConfirm', '⚠️ Please confirm your password');
    isValid = false;
  } else if (password !== confirm) {
    showError('regConfirm', '❌ Passwords do not match');
    isValid = false;
  } else {
    clearError('regConfirm');
  }

  // Validate terms
  if (!agreed) {
    showToast('⚠️ Please agree to the Terms & Privacy Policy', 'error');
    isValid = false;
  }

  if (!isValid) return;

  // Create new user
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const newUser = {
    id: Date.now(),
    name: `${firstName} ${lastName}`,
    firstName,
    lastName,
    email,
    password,
    role: 'user',
    avatar: '👤',
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));

  // Auto login
  const { password: _, ...safeUser } = newUser;
  localStorage.setItem('currentUser', JSON.stringify(safeUser));

  showToast(`🎉 Account created! Welcome to LUXE, ${firstName}!`);

  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1500);
}

// ==============================
// SOCIAL LOGIN (Demo)
// ==============================
function socialLogin(provider) {
  showToast(`🔗 ${provider} login coming soon!`);
}

// ==============================
// REDIRECT IF ALREADY LOGGED IN
// ==============================
document.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (user && window.location.pathname.includes('login')) {
    window.location.href = 'index.html';
  }
});