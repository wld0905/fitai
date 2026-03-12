// auth.js

window.addEventListener('DOMContentLoaded', function() {
    if (localStorage.getItem('fitai_user')) {
        window.location.href = 'dashboard.html';
    }
});

function showTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(function(b){ b.classList.remove('active'); });
    document.querySelectorAll('.auth-form').forEach(function(f){ f.classList.remove('active'); });
    document.getElementById(tab + 'Tab').classList.add('active');
    document.querySelectorAll('.tab-btn').forEach(function(b){
        if (tab === 'login'    && b.textContent.includes('Login'))  b.classList.add('active');
        if (tab === 'register' && b.textContent.includes('Sign'))   b.classList.add('active');
    });
}

function handleLogin() {
    var username = document.getElementById('loginUser').value.trim();
    var password = document.getElementById('loginPass').value;
    var msgEl    = document.getElementById('loginMsg');
    var btn      = document.querySelector('#loginTab .btn-primary');

    if (!username || !password) {
        showMsg(msgEl, 'Please fill in both fields.', 'error'); return;
    }

    btn.textContent = 'Logging in...';
    btn.disabled    = true;

    var xhr = new XMLHttpRequest();
    xhr.open('POST', 'php/login.php', true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.onload = function() {
        btn.textContent = 'Login →';
        btn.disabled    = false;
        try {
            var data = JSON.parse(xhr.responseText);
            if (data.success) {
                localStorage.setItem('fitai_user', JSON.stringify({ id: data.user_id, username: data.username }));
                showMsg(msgEl, 'Welcome back, ' + data.username + '!', 'success');
                setTimeout(function(){ window.location.href = 'dashboard.html'; }, 700);
            } else {
                showMsg(msgEl, data.message || 'Login failed.', 'error');
            }
        } catch(e) {
            showMsg(msgEl, 'Server error. Try again.', 'error');
        }
    };
    xhr.onerror = function() {
        btn.textContent = 'Login →';
        btn.disabled    = false;
        showMsg(msgEl, 'Cannot reach server. Check connection.', 'error');
    };
    xhr.send(JSON.stringify({ username: username, password: password }));
}

function handleRegister() {
    var username  = document.getElementById('regUser').value.trim();
    var password  = document.getElementById('regPass').value;
    var password2 = document.getElementById('regPass2').value;
    var msgEl     = document.getElementById('registerMsg');
    var btn       = document.querySelector('#registerTab .btn-primary');

    if (!username || !password || !password2) {
        showMsg(msgEl, 'Please fill in all fields.', 'error'); return;
    }
    if (username.length < 3) {
        showMsg(msgEl, 'Username must be at least 3 characters.', 'error'); return;
    }
    if (password.length < 6) {
        showMsg(msgEl, 'Password must be at least 6 characters.', 'error'); return;
    }
    if (password !== password2) {
        showMsg(msgEl, 'Passwords do not match.', 'error'); return;
    }

    btn.textContent = 'Creating...';
    btn.disabled    = true;

    var xhr = new XMLHttpRequest();
    xhr.open('POST', 'php/register.php', true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.onload = function() {
        btn.textContent = 'Create Account →';
        btn.disabled    = false;
        try {
            var data = JSON.parse(xhr.responseText);
            if (data.success) {
                localStorage.setItem('fitai_user', JSON.stringify({ id: data.user_id, username: username }));
                showMsg(msgEl, 'Account created! Redirecting...', 'success');
                setTimeout(function(){ window.location.href = 'dashboard.html'; }, 800);
            } else {
                showMsg(msgEl, data.message || 'Registration failed.', 'error');
            }
        } catch(e) {
            showMsg(msgEl, 'Server error. Try again.', 'error');
        }
    };
    xhr.onerror = function() {
        btn.textContent = 'Create Account →';
        btn.disabled    = false;
        showMsg(msgEl, 'Cannot reach server. Check connection.', 'error');
    };
    xhr.send(JSON.stringify({ username: username, password: password }));
}

function showMsg(el, msg, type) {
    el.textContent = msg;
    el.className   = 'msg-box show ' + type;
}

document.addEventListener('keydown', function(e) {
    if (e.key !== 'Enter') return;
    var active = document.querySelector('.auth-form.active');
    if (!active) return;
    if (active.id === 'loginTab')    handleLogin();
    if (active.id === 'registerTab') handleRegister();
});