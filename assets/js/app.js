/* ==========================================================
   LogiFlow CRM — App shell
========================================================== */

(function () {
  const host = document.getElementById('pageHost');
  const navItems = document.querySelectorAll('.nav-item[data-page]');

  function render(page) {
    const fn = PAGES[page] || PAGES.dashboard;
    host.style.opacity = 0;
    host.style.transform = 'translateY(10px)';
    setTimeout(() => {
      host.innerHTML = fn();
      host.style.transition = 'opacity .45s ease, transform .45s cubic-bezier(.2,.7,.2,1)';
      host.style.opacity = 1;
      host.style.transform = 'translateY(0)';
      attachInteractions();
      animateBars();
    }, 180);
  }

  function setActive(page) {
    navItems.forEach(n => n.classList.toggle('active', n.dataset.page === page));
  }

  function go(page) {
    setActive(page);
    render(page);
    if (window.location.hash !== '#' + page) {
      history.replaceState(null, '', '#' + page);
    }
  }

  navItems.forEach(n => n.addEventListener('click', e => {
    e.preventDefault();
    go(n.dataset.page);
  }));

  // initial
  const initial = (location.hash || '#dashboard').slice(1);
  go(PAGES[initial] ? initial : 'dashboard');

  // ---------- 3D tilt on cards ----------
  function attachInteractions() {
    document.querySelectorAll('.tilt').forEach(el => {
      el.addEventListener('mousemove', onTilt);
      el.addEventListener('mouseleave', resetTilt);
    });
    // dept-card jump
    document.querySelectorAll('.dept').forEach(el => {
      el.addEventListener('click', () => {
        const dp = (el.dataset.page || '').replace('-jump', '');
        if (PAGES[dp]) go(dp);
      });
    });
  }

  function onTilt(e) {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const rx = (0.5 - y) * 8;
    const ry = (x - 0.5) * 10;
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
  }
  function resetTilt(e) {
    e.currentTarget.style.transform = '';
  }

  // ---------- Bars animate-in ----------
  function animateBars() {
    document.querySelectorAll('.bar').forEach((b, i) => {
      const h = b.style.height;
      b.style.height = '0%';
      b.style.transition = 'height .8s cubic-bezier(.2,.7,.2,1)';
      setTimeout(() => { b.style.height = h; }, 60 + i * 22);
    });
    document.querySelectorAll('.bar-line > span').forEach((s, i) => {
      const w = s.style.width;
      s.style.width = '0%';
      setTimeout(() => { s.style.width = w; }, 100 + i * 40);
    });
  }

  // ---------- Theme toggle ----------
  const themeBtn = document.getElementById('themeBtn');
  themeBtn.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? '' : 'dark';
    if (next) document.documentElement.setAttribute('data-theme', next);
    else document.documentElement.removeAttribute('data-theme');
    themeBtn.querySelector('span').textContent = next === 'dark' ? '☾' : '☼';
    localStorage.setItem('logiflow-theme', next);
  });
  const savedTheme = localStorage.getItem('logiflow-theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeBtn.querySelector('span').textContent = '☾';
  }

  // ---------- Modal ----------
  const modal = document.getElementById('ticketModal');
  function openModal() { modal.classList.add('open'); }
  function closeModal() { modal.classList.remove('open'); }
  document.getElementById('newTicketBtn').addEventListener('click', openModal);
  modal.addEventListener('click', e => { if (e.target.matches('[data-close]')) closeModal(); });
  window.openTicketModal = openModal;

  document.getElementById('ticketForm').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newTicket = {
      id: 'T-' + (2900 + Math.floor(Math.random() * 100)),
      title: fd.get('title'),
      desc: fd.get('desc') || '—',
      from: fd.get('from'),
      to:   fd.get('to'),
      priority: fd.get('priority'),
      status: 'new',
      assignees: [(CRM.user.initials || 'YO')],
      grad: 1 + Math.floor(Math.random() * 6)
    };
    CRM.tickets.unshift(newTicket);
    closeModal();
    e.target.reset();
    // jump to tickets page
    go('tickets');
    toast(`Murojaat ${newTicket.id} yaratildi!`);
  });

  // ---------- Toast ----------
  function toast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = `
      position: fixed; bottom: 24px; right: 24px; z-index: 100;
      background: var(--grad-1); color: #fff; font-weight: 600; font-size: 13px;
      padding: 14px 20px; border-radius: 14px;
      box-shadow: 0 16px 40px rgba(37, 99, 235, .28);
      transform: translateY(20px); opacity: 0;
      transition: all .35s cubic-bezier(.2,.7,.2,1);
    `;
    document.body.appendChild(t);
    requestAnimationFrame(() => { t.style.transform = 'translateY(0)'; t.style.opacity = 1; });
    setTimeout(() => { t.style.opacity = 0; t.style.transform = 'translateY(20px)'; }, 3000);
    setTimeout(() => t.remove(), 3500);
  }
  window.toast = toast;

  // ---------- Keyboard shortcuts ----------
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      document.querySelector('.search input').focus();
    }
    if (e.key === 'Escape') closeModal();
  });

  // ---------- Loader ----------
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.getElementById('loader').classList.add('hidden');
    }, 700);
  });

  // ---------- B2B pending requests badge ----------
  const b2bBadge = document.getElementById('b2bBadge');
  if (b2bBadge && typeof b2bPendingRequests === 'function') {
    const n = b2bPendingRequests().length;
    if (n > 0) { b2bBadge.textContent = n; b2bBadge.style.display = ''; }
  }
})();
