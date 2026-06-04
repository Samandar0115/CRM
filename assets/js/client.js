/* =========================================================
   LogiFlow — Mijoz kabineti (frontend logikasi)
   ---------------------------------------------------------
   Ikki rejim:
   • Offline demo: data.js dagi CRM.b2bClients dan o'qiydi.
   • Online: window.LOGIFLOW_CONFIG.SUPABASE_URL bo'lsa, API ishlatadi.
========================================================= */

(function () {
  const cfg = window.LOGIFLOW_CONFIG || {};
  const useApi = !!(cfg.get ? cfg.get('SUPABASE_URL') : cfg.SUPABASE_URL);
  const STORAGE_KEY = 'logiflow-client-id';

  // DOM
  const loginSection     = document.getElementById('loginSection');
  const dashboardSection = document.getElementById('dashboardSection');
  const loginForm        = document.getElementById('loginForm');
  const clientIdInput    = document.getElementById('clientIdInput');
  const logoutBtn        = document.getElementById('logoutBtn');
  const callMgrBtn       = document.getElementById('callMgrBtn');
  const callModal        = document.getElementById('callModal');
  const callForm         = document.getElementById('callForm');
  const refreshBtn       = document.getElementById('refreshBtn');

  let currentClient = null;
  let currentShipments = [];

  // --------- Mock fallback (data.js) ----------
  function mockFindClient(externalId) {
    const c = CRM.b2bClients.find(x => x.id === externalId);
    if (!c) return null;
    const mgr = CRM.b2bManager;
    return {
      id: c.id, external_id: c.id, name: c.name, company: c.company,
      segment: c.segment, needs: c.needs, ideal_price: c.idealPrice,
      manager: { name: mgr.name, role: mgr.role }
    };
  }
  function mockShipments(clientExt) {
    // shimmer: hammasi uchun bir xil mock + 2 ta mijozga maxsus
    const base = CRM.shipments.map((s, i) => ({
      id: s.id, external_id: s.id, route: s.route, driver: s.driver,
      truck: s.truck, weight_kg: parseFloat(s.weight) * 1000,
      status: s.status === "Yo'lda" ? 'in_transit'
            : s.status === 'Yetkazildi' ? 'delivered'
            : s.status === 'Yuklanmoqda' ? 'loading' : 'pending',
      eta: s.eta, progress: s.progress
    }));
    // har bir mijozga turli kesim
    const hash = clientExt.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return base.slice(0, 3 + (hash % 3));
  }

  // --------- API rejimi ----------
  async function apiFetch(path, opts = {}) {
    const base = cfg.get ? cfg.get('API_BASE') : (cfg.API_BASE || '/api');
    const r = await fetch(`${base}${path}`, {
      headers: { 'content-type': 'application/json' }, ...opts
    });
    return r.json();
  }

  // --------- Login ----------
  function showLogin() {
    loginSection.hidden = false;
    dashboardSection.hidden = true;
  }
  function showDashboard() {
    loginSection.hidden = true;
    dashboardSection.hidden = false;
  }

  async function loadClient(externalId) {
    const c = mockFindClient(externalId);
    if (!c) {
      toast(`Mijoz ${externalId} topilmadi`);
      return false;
    }
    currentClient = c;
    renderClient();
    await loadShipments();
    return true;
  }

  async function loadShipments() {
    currentShipments = mockShipments(currentClient.external_id);
    renderShipments();
    renderKpi();
  }

  // --------- Render ----------
  function renderClient() {
    document.getElementById('clientName').textContent = currentClient.name;
    document.getElementById('clientCompany').textContent = currentClient.company || '';

    const seg = currentClient.segment || 'Silver';
    const segColors = { Platinum: '#1e40af', Gold: '#2563eb', Silver: '#64748b' };
    const chip = document.getElementById('segmentChip');
    chip.textContent = `★ ${seg}`;
    chip.style.background = (segColors[seg] || '#888') + '22';
    chip.style.color = segColors[seg] || '#888';
    chip.style.border = '0';

    document.getElementById('managerChip').textContent =
      `Menejer: ${currentClient.manager?.name || '—'}`;
  }

  function statusLabel(s) {
    const map = {
      pending: { t: 'Kutilmoqda', c: 'chip-warn' },
      loading: { t: 'Yuklanmoqda', c: 'chip-warn' },
      in_transit: { t: "Yo'lda", c: 'chip-info' },
      delivered: { t: 'Yetkazildi', c: 'chip-pos' }
    };
    return map[s] || { t: s, c: '' };
  }

  function renderShipments() {
    const list = document.getElementById('shipmentsList');
    if (!currentShipments.length) {
      list.innerHTML = `<div class="empty"><p>Hozircha faol yuklar yo'q</p></div>`;
      return;
    }
    list.innerHTML = currentShipments.map(s => {
      const st = statusLabel(s.status);
      return `
        <div class="ship-card">
          <div>
            <div class="ship-id">${s.external_id || s.id}</div>
            <div class="ship-route">${s.route || ''}</div>
            <div class="ship-meta">
              ${s.driver ? `Haydovchi: <strong>${s.driver}</strong> · ` : ''}
              ${s.truck ? `${s.truck} · ` : ''}
              ${s.weight_kg ? `${(s.weight_kg / 1000).toFixed(1)} t` : ''}
            </div>
            <div class="ship-meta">ETA: ${s.eta || '—'}</div>
          </div>
          <span class="chip ${st.c}">${st.t}</span>
          <div class="ship-progress">
            <div class="bar-line" style="--g: var(--grad-1)">
              <span style="width:${s.progress || 0}%"></span>
            </div>
            <div class="muted" style="font-size: 11px; margin-top: 4px; text-align: right">
              ${s.progress || 0}%
            </div>
          </div>
        </div>`;
    }).join('');
    document.getElementById('shipmentsSub').textContent =
      `${currentShipments.length} ta yuk · oxirgi yangilanish: hozir`;
  }

  function renderKpi() {
    const active    = currentShipments.filter(s => s.status === 'in_transit').length;
    const delivered = currentShipments.filter(s => s.status === 'delivered').length;
    const pending   = currentShipments.filter(s => ['pending', 'loading'].includes(s.status)).length;
    const reqCount  = CRM.callRequests.filter(r =>
      r.status === 'pending' && r.clientId === currentClient.external_id
    ).length;

    document.getElementById('activeShipments').textContent = active;
    document.getElementById('deliveredShipments').textContent = delivered;
    document.getElementById('pendingShipments').textContent = pending;
    document.getElementById('pendingRequests').textContent = reqCount;
  }

  // --------- Modal ----------
  function openModal() { callModal.classList.add('open'); }
  function closeModal() { callModal.classList.remove('open'); }

  callModal.addEventListener('click', e => {
    if (e.target.matches('[data-close]')) closeModal();
  });

  callMgrBtn.addEventListener('click', openModal);

  callForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const reason = fd.get('reason');
    const priority = fd.get('priority');

    if (useApi) {
      try {
        const res = await apiFetch('/call-request', {
          method: 'POST',
          body: JSON.stringify({
            client_id: currentClient.id,
            reason, priority
          })
        });
        if (res?.ok) {
          toast('☎ So\'rovingiz yuborildi! Menejer tez orada bog\'lanadi.');
        } else {
          toast('Xato: ' + (res?.error || 'noma\'lum'));
        }
      } catch (err) {
        toast('Tarmoq xatosi: ' + err.message);
      }
    } else {
      // Mock: data.js dagi callRequests ga qo'shamiz
      CRM.callRequests.unshift({
        id: 'CR-' + (1050 + Math.floor(Math.random() * 100)),
        clientId: currentClient.external_id,
        reason, priority,
        created: 'Hozir',
        status: 'pending'
      });
      toast('☎ So\'rovingiz yuborildi! (demo rejim)');
    }

    closeModal();
    e.target.reset();
    renderKpi();
  });

  // --------- Tezkor amallar ----------
  document.querySelectorAll('.quick').forEach(btn => {
    btn.addEventListener('click', () => {
      const a = btn.dataset.action;
      if (a === 'call') openModal();
      else if (a === 'telegram') {
        const u = cfg.get ? cfg.get('TELEGRAM_BOT_USERNAME') : cfg.TELEGRAM_BOT_USERNAME;
        if (u) {
          window.open(`https://t.me/${u}?start=${currentClient.external_id}`, '_blank');
        } else {
          toast('Telegram bot hali sozlanmagan — admin paneliga kiring');
        }
      } else if (a === 'newOrder') {
        toast('Yangi buyurtma — keyingi versiyada');
      } else if (a === 'invoice') {
        toast('Hisob-faktura — keyingi versiyada');
      }
    });
  });

  // --------- Login form ----------
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = clientIdInput.value.trim().toUpperCase();
    if (!id) return;
    const ok = await loadClient(id);
    if (ok) {
      localStorage.setItem(STORAGE_KEY, id);
      showDashboard();
    }
  });

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    currentClient = null;
    showLogin();
  });

  refreshBtn?.addEventListener('click', loadShipments);

  // Tabs (placeholder)
  document.querySelectorAll('.nav-pill').forEach(p => {
    p.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.nav-pill').forEach(x => x.classList.remove('active'));
      p.classList.add('active');
    });
  });

  // --------- Toast ----------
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

  // --------- Boshlang'ich ---------
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    loadClient(saved).then(ok => ok ? showDashboard() : showLogin());
  } else {
    showLogin();
  }
})();
