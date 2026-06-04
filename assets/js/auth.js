/* =========================================================
   LogiFlow — Oddiy brauzer-tarafdagi autentifikatsiya
   ---------------------------------------------------------
   Demo darajadagi auth (localStorage + SHA-256 hash).
   Ishlab chiqarish uchun Supabase Auth ga o'tkazish tavsiya etiladi.

   Standart hisoblar (birinchi kirishda):
     - admin    / admin123
     - operator / operator123

   Admin paneli > Sozlamalar > Foydalanuvchilar dan parol o'zgartiriladi.
========================================================= */

(function () {
  const USERS_KEY   = 'logiflow-users';
  const SESSION_KEY = 'logiflow-session';
  const SESSION_TTL = 1000 * 60 * 60 * 12;  // 12 soat

  const DEFAULT_USERS = [
    { username: 'admin',    role: 'admin',    password: 'admin123' },
    { username: 'operator', role: 'operator', password: 'operator123' }
  ];

  // SHA-256 hash (SubtleCrypto)
  async function sha256(text) {
    const buf = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(text)
    );
    return Array.from(new Uint8Array(buf))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  async function ensureDefaults() {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw);
    const users = [];
    for (const u of DEFAULT_USERS) {
      users.push({
        username: u.username,
        role: u.role,
        passHash: await sha256(u.password)
      });
    }
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return users;
  }

  function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
    catch { return []; }
  }
  function setUsers(arr) {
    localStorage.setItem(USERS_KEY, JSON.stringify(arr));
  }

  function getSession() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      if (!s) return null;
      if (Date.now() - s.at > SESSION_TTL) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return s;
    } catch { return null; }
  }
  function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      username: user.username, role: user.role, at: Date.now()
    }));
  }
  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  async function login(username, password) {
    const users = await ensureDefaults();
    const u = users.find(x => x.username.toLowerCase() === username.toLowerCase());
    if (!u) return { ok: false, error: 'Foydalanuvchi topilmadi' };
    const h = await sha256(password);
    if (h !== u.passHash) return { ok: false, error: 'Parol noto\'g\'ri' };
    setSession(u);
    return { ok: true, user: { username: u.username, role: u.role } };
  }

  async function changePassword(username, oldPwd, newPwd) {
    const users = getUsers();
    const u = users.find(x => x.username === username);
    if (!u) return { ok: false, error: 'Foydalanuvchi topilmadi' };
    if (oldPwd) {
      const h = await sha256(oldPwd);
      if (h !== u.passHash) return { ok: false, error: 'Eski parol noto\'g\'ri' };
    }
    if (!newPwd || newPwd.length < 6) {
      return { ok: false, error: 'Parol kamida 6 ta belgi bo\'lishi kerak' };
    }
    u.passHash = await sha256(newPwd);
    setUsers(users);
    return { ok: true };
  }

  // ---- Login overlay (har bir himoyalangan sahifada) ----
  function injectLoginUI(requiredRole, opts = {}) {
    const css = `
      .auth-overlay {
        position: fixed; inset: 0; z-index: 9999;
        display: grid; place-items: center;
        background: var(--bg, #f6f8fc);
        padding: 24px;
      }
      .auth-card {
        width: 100%; max-width: 380px;
        background: var(--card, #fff);
        border: 1px solid var(--line, rgba(0,0,0,.08));
        border-radius: 22px; padding: 32px;
        box-shadow: 0 20px 50px rgba(37, 99, 235, .12);
        backdrop-filter: blur(20px);
      }
      .auth-card h2 { margin-bottom: 6px; font-size: 22px; }
      .auth-card .sub { color: var(--ink-mute, #64748b); font-size: 13px; margin-bottom: 20px; }
      .auth-card label {
        display: block; font-size: 11px; font-weight: 600;
        text-transform: uppercase; letter-spacing: .5px;
        color: var(--ink-soft, #475569); margin-bottom: 6px;
      }
      .auth-card input {
        width: 100%; padding: 12px 14px;
        background: var(--card-2, #f1f5f9);
        border: 1px solid var(--line, rgba(0,0,0,.06));
        border-radius: 12px; font-size: 14px; color: var(--ink, #0f172a);
        margin-bottom: 14px; outline: 0; transition: all .2s ease;
      }
      .auth-card input:focus {
        border-color: #2563eb;
        box-shadow: 0 0 0 4px rgba(37, 99, 235, .12);
      }
      .auth-card button {
        width: 100%; padding: 12px;
        background: linear-gradient(135deg, #2563eb, #3b82f6);
        color: #fff; border: 0; border-radius: 12px;
        font-weight: 600; font-size: 14px; cursor: pointer;
        box-shadow: 0 10px 24px rgba(37, 99, 235, .28);
        transition: transform .2s ease;
      }
      .auth-card button:hover { transform: translateY(-1px); }
      .auth-err {
        background: rgba(239, 68, 68, .08); color: #b91c1c;
        padding: 10px 12px; border-radius: 10px; font-size: 12px;
        margin-bottom: 14px; display: none;
      }
      .auth-hint {
        margin-top: 16px; padding: 12px;
        background: rgba(37, 99, 235, .06);
        border-radius: 10px; font-size: 11px;
        color: var(--ink-soft, #475569);
        line-height: 1.6;
      }
      .auth-hint code {
        background: var(--card-2, #f1f5f9); padding: 1px 6px;
        border-radius: 4px; font-family: 'Space Grotesk', monospace;
      }
    `;

    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    const overlay = document.createElement('div');
    overlay.className = 'auth-overlay';
    overlay.innerHTML = `
      <div class="auth-card">
        <h2>${opts.title || 'Tizimga kirish'}</h2>
        <p class="sub">${opts.subtitle || 'LogiFlow CRM hisobingiz bilan kiring'}</p>
        <form id="authForm">
          <div class="auth-err" id="authErr"></div>
          <label>Foydalanuvchi nomi</label>
          <input type="text" id="authUser" autocomplete="username"
                 value="${requiredRole === 'admin' ? 'admin' : 'operator'}" required />
          <label>Parol</label>
          <input type="password" id="authPass" autocomplete="current-password" required />
          <button type="submit">Kirish</button>
        </form>
        <div class="auth-hint">
          <strong>Standart hisoblar:</strong><br>
          • <code>admin</code> / <code>admin123</code> — admin paneli<br>
          • <code>operator</code> / <code>operator123</code> — operator paneli<br>
          Parolni admin panelida o'zgartirish mumkin.
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const form = overlay.querySelector('#authForm');
    const err  = overlay.querySelector('#authErr');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      err.style.display = 'none';
      const u = overlay.querySelector('#authUser').value.trim();
      const p = overlay.querySelector('#authPass').value;
      const res = await login(u, p);
      if (!res.ok) {
        err.textContent = res.error;
        err.style.display = 'block';
        return;
      }
      if (requiredRole && res.user.role !== requiredRole && res.user.role !== 'admin') {
        err.textContent = `Bu sahifa uchun "${requiredRole}" huquqi kerak`;
        err.style.display = 'block';
        return;
      }
      overlay.remove();
      style.remove();
      if (opts.onSuccess) opts.onSuccess(res.user);
    });
  }

  // ---- Sahifani himoyalash ----
  async function require(role, opts = {}) {
    await ensureDefaults();
    const s = getSession();
    if (s && (role === 'any' || s.role === role || s.role === 'admin')) {
      return s;
    }
    return new Promise(resolve => {
      injectLoginUI(role, {
        ...opts,
        onSuccess: u => resolve(u)
      });
    });
  }

  // ---- Logout ----
  function logout(redirect = '/') {
    clearSession();
    window.location.href = redirect;
  }

  // ---- Public API ----
  window.LOGIFLOW_AUTH = {
    require, login, logout, sha256,
    getSession, clearSession,
    getUsers, setUsers,
    changePassword, ensureDefaults
  };
})();
