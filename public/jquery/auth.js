// Lightweight client-side auth for the Health Diet System
// Stores users in localStorage under key `hds_users` and current session under `hds_currentUser`.
// Passwords are hashed with SHA-256 via Web Crypto before storing.

(function(window){
  // New behavior: use backend API if available at window.API_BASE (default http://localhost:3000/api)
  const SESSION_KEY = 'hds_currentUser';
  const API_BASE = window.API_BASE || 'http://localhost:3000/api';

  function saveSession(session){
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function getCurrentUser(){
    try{
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    }catch(e){
      return null;
    }
  }

  function logoutUser(redirectTo){
    localStorage.removeItem(SESSION_KEY);
    if(redirectTo) location.href = redirectTo;
  }

  function ensureAuthenticated(redirectTo = 'login.html'){
    const u = getCurrentUser();
    if(!u){
      const path = location.pathname.toLowerCase();
      if(!path.endsWith('/' + redirectTo.toLowerCase())){
        location.href = redirectTo;
      }
      return false;
    }
    return true;
  }

  async function registerUser({username, email, password, gender, country}){
    if(!username || !email || !password) {
      window.dialog.error('Please fill in all required fields.', 'Registration Error');
      throw new Error('Missing fields');
    }
    // call backend
    try{
      const res = await fetch(API_BASE + '/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, gender, country })
      });
      const data = await res.json();
      if(!res.ok){
        window.dialog.error(data && data.error ? data.error : 'Registration failed', 'Registration Error');
        throw new Error(data && data.error ? data.error : 'Registration failed');
      }
      const session = { 
        id: data.user.id, 
        username: data.user.username, 
        email: data.user.email,
        gender: data.user.gender,
        country: data.user.country 
      };
      saveSession(session);
      window.dialog.success('Registration successful! Redirecting to dashboard...', 'Success!');
      return session;
    }catch(err){
      // If backend unreachable, fallback to client-side storage
      if(err && (err.name === 'TypeError' || err.message === 'Failed to fetch')){
        console.warn('Backend not reachable, falling back to local storage auth');
        return registerLocal({username, email, password});
      }
      throw err;
    }
  }

  async function loginUser({email, password}){
    if(!email || !password) {
      window.dialog.error('Please enter both email and password.', 'Login Error');
      throw new Error('Missing email or password');
    }
    try{
      const res = await fetch(API_BASE + '/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if(!res.ok){
        window.dialog.error(data && data.error ? data.error : 'Login failed', 'Login Error');
        throw new Error(data && data.error ? data.error : 'Login failed');
      }
      const session = { id: data.user.id, username: data.user.username, email: data.user.email };
      saveSession(session);
      window.dialog.success('Login successful! Redirecting to dashboard...', 'Success!');
      return session;
    }catch(err){
      // fallback to local authentication if backend not available
      if(err && (err.name === 'TypeError' || err.message === 'Failed to fetch')){
        console.warn('Backend not reachable, falling back to local storage auth');
        return loginLocal({email, password});
      }
      throw err;
    }
  }

  // Local fallback implementations (kept for offline/demo mode)
  function loadUsers(){
    try { const raw = localStorage.getItem('hds_users'); return raw ? JSON.parse(raw) : []; } catch(e){ return []; }
  }
  function saveUsers(users){ localStorage.setItem('hds_users', JSON.stringify(users)); }

  async function hashPassword(password) {
    const enc = new TextEncoder();
    const data = enc.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2,'0')).join('');
  }

  async function registerLocal({username, email, password, gender, country}){
    const users = loadUsers();
    const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if(exists) {
      window.dialog.error('A user with that email already exists', 'Registration Error');
      throw new Error('A user with that email already exists');
    }
    const passwordHash = await hashPassword(password);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2,8);
    const user = {id, username, email, passwordHash, gender, country, createdAt: new Date().toISOString()};
    users.push(user);
    saveUsers(users);
    const session = {id: user.id, username: user.username, email: user.email, gender: user.gender, country: user.country};
    saveSession(session);
    window.dialog.success('Registration successful! Redirecting to dashboard...', 'Success!');
    return session;
  }

  async function loginLocal({email, password}){
    const users = loadUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if(!user) {
      window.dialog.error('No user found with that email', 'Login Error');
      throw new Error('No user found with that email');
    }
    const passwordHash = await hashPassword(password);
    if(passwordHash !== user.passwordHash) {
      window.dialog.error('Invalid password', 'Login Error');
      throw new Error('Invalid credentials');
    }
    const session = {id: user.id, username: user.username, email: user.email};
    saveSession(session);
    window.dialog.success('Login successful! Redirecting to dashboard...', 'Success!');
    return session;
  }

  // Expose API
  window.auth = {
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser,
    ensureAuthenticated
  };

})(window);
