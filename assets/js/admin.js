/* =========================================================
   LogiFlow — Admin paneli logikasi
========================================================= */

(function () {
  const cfg = window.LOGIFLOW_CONFIG || {};
  const app = document.getElementById('adminApp');

  const SECTIONS = {
    overview: renderOverview,
    managers: renderManagers,
    clients:  renderClients,
    bot:      renderBot,
    settings: renderSettings
  };

  function fmt(n) {
    if (typeof n !== 'number') return n;
    return n.toLocaleString('uz-UZ');
  }

  // -----------------------------------------------
  function renderOverview() {
    const portfolio = b2bPortfolioGrowth();
    const revenue   = b2bRevenueTotals();
    const pending   = b2bPendingRequests();
    const total     = CRM.b2bClients.length;
    const platinum  = CRM.b2bClients.filter(c => c.segment === 'Platinum').length;

    return `
      <div class="page-head">
        <div>
          <h2>Admin paneli — umumiy ko'rinish</h2>
          <p>Tizimning barcha bo'limlari va menejerlar samaradorligi</p>
        </div>
        <div class="tools">
          <span class="chip chip-pos"><span class="status-dot sd-green"></span> Tizim onlayn</span>
          <button class="cta-btn">⤓ Hisobot eksport</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi tilt" style="--g: var(--grad-4)">
          <div class="kpi-spot"></div><div class="kpi-icon">♛</div>
          <p class="kpi-title">Jami VIP mijozlar</p>
          <p class="kpi-value">${total}</p>
          <div class="kpi-meta"><span class="chip chip-info">${platinum} Platinum</span><span>portfeldagi</span></div>
        </div>
        <div class="kpi tilt" style="--g: var(--grad-1)">
          <div class="kpi-spot"></div><div class="kpi-icon">⊛</div>
          <p class="kpi-title">Portfel hajmi</p>
          <p class="kpi-value">${fmt(portfolio.curr)} t</p>
          <div class="kpi-meta">
            <span class="chip ${portfolio.pct >= 0 ? 'chip-pos' : 'chip-neg'}">
              ${portfolio.pct >= 0 ? '▲' : '▼'} ${portfolio.pct.toFixed(1)}%
            </span>
            <span>o'tgan oyga</span>
          </div>
        </div>
        <div class="kpi tilt" style="--g: var(--grad-6)">
          <div class="kpi-spot"></div><div class="kpi-icon">₿</div>
          <p class="kpi-title">Oylik aylanma</p>
          <p class="kpi-value">${fmt(revenue.curr)} mln</p>
          <div class="kpi-meta">
            <span class="chip ${revenue.pct >= 0 ? 'chip-pos' : 'chip-neg'}">
              ${revenue.pct >= 0 ? '▲' : '▼'} ${revenue.pct.toFixed(1)}%
            </span>
            <span>so'm</span>
          </div>
        </div>
        <div class="kpi tilt" style="--g: var(--grad-3)">
          <div class="kpi-spot"></div><div class="kpi-icon">☎</div>
          <p class="kpi-title">Faol so'rovlar</p>
          <p class="kpi-value">${pending.length}</p>
          <div class="kpi-meta"><span class="chip chip-warn">Kutilmoqda</span><span>menejerlarga</span></div>
        </div>
      </div>

      <div class="grid-2" style="margin-top: 18px">
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Menejerlar reytingi</h3>
              <p class="sub">Portfel o'sishi bo'yicha</p>
            </div>
          </div>
          <div class="activity-list">
            ${mockManagerRanking().map((m, i) => `
              <div class="activity">
                <div class="activity-dot" style="background: var(--grad-${(i%6)+1})">${m.init}</div>
                <div class="activity-body">
                  <p><strong>${m.name}</strong></p>
                  <p class="meta">${m.role} · ${m.clients} ta mijoz</p>
                  <div class="bar-line" style="margin-top:6px; --g: var(--grad-${(i%6)+1})">
                    <span style="width: ${Math.min(100, m.growth * 4)}%"></span>
                  </div>
                </div>
                <span class="chip ${m.growth >= 0 ? 'chip-pos' : 'chip-neg'}">
                  ${m.growth >= 0 ? '▲' : '▼'} ${m.growth.toFixed(1)}%
                </span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h3>So'nggi qo'ng'iroq so'rovlari</h3>
              <p class="sub">Tizim bo'yicha · jonli</p>
            </div>
          </div>
          <div class="activity-list">
            ${CRM.callRequests.slice(0, 6).map(r => {
              const c = b2bClientById(r.clientId);
              const p = prio(r.priority);
              return `
                <div class="activity">
                  <div class="activity-dot" style="background: var(--grad-${c?.grad || 1})">${c?.init || '?'}</div>
                  <div class="activity-body">
                    <p><strong>${c?.name || "Noma'lum"}</strong> · ${c?.company || ''}</p>
                    <p class="meta">${r.reason}</p>
                  </div>
                  <div style="display:flex; flex-direction: column; gap: 4px; align-items: flex-end">
                    <span class="chip ${p.cls}" style="font-size:10px">${p.label}</span>
                    <span class="muted" style="font-size:11px">${r.created}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function mockManagerRanking() {
    // Demo: hozircha bitta menejer (data.js dagi b2bManager).
    // Real bazada — managers jadvalidan.
    return [
      { name: CRM.b2bManager.name, role: CRM.b2bManager.role, init: 'AS',
        clients: CRM.b2bClients.length, growth: b2bPortfolioGrowth().pct },
      { name: 'Rashidov Akmal',    role: 'Hisob menejeri',   init: 'RA',
        clients: 86, growth: 7.2 },
      { name: 'Mirzayeva Sevara',  role: 'Hisob menejeri',   init: 'MS',
        clients: 72, growth: 4.8 },
      { name: 'Yusupov Doniyor',   role: 'Junior menejer',   init: 'YD',
        clients: 45, growth: -1.4 }
    ].sort((a, b) => b.growth - a.growth);
  }

  // -----------------------------------------------
  function renderManagers() {
    const list = mockManagerRanking();
    return `
      <div class="page-head">
        <div>
          <h2>Menejerlar</h2>
          <p>Hisob menejerlari va ularning portfeli</p>
        </div>
        <div class="tools">
          <button class="cta-btn">+ Yangi menejer</button>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Hisob menejerlari</h3><p class="sub">${list.length} ta · tartiblangan o'sish bo'yicha</p></div>
        </div>
        <div class="table-wrap">
          <table class="tbl admin-table">
            <thead>
              <tr><th>Menejer</th><th>Rol</th><th>Mijozlar</th><th>O'sish</th><th>Telegram</th><th>Amal</th></tr>
            </thead>
            <tbody>
              ${list.map((m, i) => `
                <tr>
                  <td><div class="row-flex">
                    <span class="avatar-sm" style="background: var(--grad-${(i%6)+1})">${m.init}</span>
                    <strong>${m.name}</strong>
                  </div></td>
                  <td>${m.role}</td>
                  <td>${m.clients}</td>
                  <td><span class="chip ${m.growth >= 0 ? 'chip-pos' : 'chip-neg'}">
                    ${m.growth >= 0 ? '▲' : '▼'} ${m.growth.toFixed(1)}%
                  </span></td>
                  <td>${i === 0 ? `<span class="chip chip-pos">✓ Bog'langan</span>` : `<span class="chip chip-warn">Yo'q</span>`}</td>
                  <td><button class="ghost-btn">Tahrirlash</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // -----------------------------------------------
  function renderClients() {
    return `
      <div class="page-head">
        <div>
          <h2>Barcha mijozlar</h2>
          <p>${CRM.b2bClients.length} ta VIP mijoz · portfel ko'rinishi</p>
        </div>
        <div class="tools">
          <button class="ghost-btn">⤓ CSV</button>
          <button class="cta-btn">+ Mijoz qo'shish</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="tbl admin-table">
            <thead>
              <tr><th>ID</th><th>Mijoz</th><th>Kompaniya</th><th>Segment</th><th>Hajm (oy)</th><th>O'sish</th><th>Oxirgi aloqa</th></tr>
            </thead>
            <tbody>
              ${CRM.b2bClients.map(c => {
                const g = b2bGrowthPct(c);
                return `
                  <tr>
                    <td><strong>${c.id}</strong></td>
                    <td>
                      <div class="row-flex">
                        <span class="avatar-sm" style="background: var(--grad-${c.grad})">${c.init}</span>
                        ${c.name}
                      </div>
                    </td>
                    <td>${c.company}</td>
                    <td><span class="chip">${c.segment}</span></td>
                    <td>${c.currVolume} t</td>
                    <td><span class="chip ${g >= 0 ? 'chip-pos' : 'chip-neg'}">
                      ${g >= 0 ? '▲' : '▼'} ${g.toFixed(1)}%
                    </span></td>
                    <td>${c.lastContact}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // -----------------------------------------------
  function renderBot() {
    const tgConfigured = !!cfg.TELEGRAM_BOT_USERNAME;
    const sample = window.location.origin + '/api/telegram';

    return `
      <div class="page-head">
        <div>
          <h2>Telegram bot</h2>
          <p>Mijoz ↔ menejer aloqasi uchun bot · webhook orqali</p>
        </div>
        <div class="tools">
          <span class="chip ${tgConfigured ? 'chip-pos' : 'chip-warn'}">
            ${tgConfigured ? '● Sozlangan' : '▲ Sozlash kerak'}
          </span>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Bot holati</h3><p class="sub">Real-vaqt statistikasi</p></div>
        </div>
        <div class="bot-status">
          <div class="bot-stat">
            <div class="bot-stat-label">Faol foydalanuvchilar</div>
            <div class="bot-stat-value">${CRM.b2bClients.length}</div>
          </div>
          <div class="bot-stat">
            <div class="bot-stat-label">Bugungi xabarlar</div>
            <div class="bot-stat-value">${42 + Math.floor(Math.random() * 20)}</div>
          </div>
          <div class="bot-stat">
            <div class="bot-stat-label">Hal qilingan so'rovlar</div>
            <div class="bot-stat-value">${CRM.callRequests.filter(r => r.status === 'resolved').length}</div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top: 18px">
        <div class="card-head">
          <div><h3>Sozlash bo'yicha qadamlar</h3><p class="sub">Netlify environment variables va Telegram webhook</p></div>
        </div>
        <ol style="line-height: 1.8; padding-left: 20px;">
          <li>
            <strong>@BotFather</strong> dan bot yarating va tokenni oling.
          </li>
          <li>
            Netlify saytingiz <em>Site settings → Environment variables</em> ga quyidagilarni qo'shing:
            <code class="bot-cmd">TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjkl…</code>
            <code class="bot-cmd">SUPABASE_URL=https://&lt;your-project&gt;.supabase.co</code>
            <code class="bot-cmd">SUPABASE_SERVICE_ROLE_KEY=eyJh…</code>
          </li>
          <li>
            Webhook'ni o'rnatish (bir martalik):
            <code class="bot-cmd">curl -F "url=${sample}" \\
  https://api.telegram.org/bot&lt;TOKEN&gt;/setWebhook</code>
          </li>
          <li>
            <code>assets/js/config.js</code> ichida <code>TELEGRAM_BOT_USERNAME</code> ni
            kiriting — mijoz "Botga ulanish" tugmasi orqali botga to'g'ridan-to'g'ri o'tadi.
          </li>
        </ol>
      </div>

      <div class="card" style="margin-top: 18px">
        <div class="card-head">
          <div><h3>Bot buyruqlari</h3><p class="sub">Mijoz @bot ga yuborishi mumkin</p></div>
        </div>
        <div class="activity-list">
          ${[
            { c: '/start B2B-001', d: 'Mijoz ID si bilan ro\'yxatdan o\'tish' },
            { c: '/yuklar',        d: 'Joriy yuklar holatini ko\'rish' },
            { c: '/menejer',       d: 'Menejerdan qo\'ng\'iroq so\'rash' },
            { c: '/yordam',        d: 'Buyruqlar ro\'yxati' }
          ].map((cmd, i) => `
            <div class="activity">
              <div class="activity-dot" style="background: var(--grad-${(i%6)+1})">✈</div>
              <div class="activity-body">
                <p><strong style="font-family: 'Space Grotesk', monospace">${cmd.c}</strong></p>
                <p class="meta">${cmd.d}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // -----------------------------------------------
  function renderSettings() {
    const all = cfg.getAll();
    const webhookUrl = window.location.origin + '/api/telegram';

    return `
      <div class="page-head">
        <div>
          <h2>Tizim sozlamalari</h2>
          <p>Hammasini shu yerdan sozlang — kod tahrirlash shart emas</p>
        </div>
        <div class="tools">
          <button class="ghost-btn" id="resetBtn">⟲ Bosh holatga qaytarish</button>
        </div>
      </div>

      <!-- 1) Supabase -->
      <div class="card">
        <div class="card-head">
          <div>
            <h3>1️⃣ Supabase (ma'lumotlar bazasi)</h3>
            <p class="sub">Mijozlar, yuklar va so'rovlar shu yerda saqlanadi</p>
          </div>
          <span class="chip ${all.SUPABASE_URL ? 'chip-pos' : 'chip-warn'}" id="supaStatus">
            ${all.SUPABASE_URL ? "● Sozlangan" : "▲ Bo'sh"}
          </span>
        </div>
        <form class="admin-form" id="supaForm">
          <div class="form-row">
            <label>Project URL</label>
            <input type="text" name="SUPABASE_URL" value="${all.SUPABASE_URL}"
                   placeholder="https://xxxxxxxxxxxx.supabase.co" />
            <p class="muted" style="font-size: 11px; margin-top: 4px">
              Supabase → Project Settings → API → Project URL
            </p>
          </div>
          <div class="form-row">
            <label>Anon (public) key</label>
            <input type="text" name="SUPABASE_ANON_KEY" value="${all.SUPABASE_ANON_KEY}"
                   placeholder="eyJhbGciOiJI…" />
            <p class="muted" style="font-size: 11px; margin-top: 4px">
              Bu kalit ommaviy hisoblanadi — brauzerda ishlatish xavfsiz
            </p>
          </div>
          <div class="form-actions">
            <button type="button" class="ghost-btn" id="testSupaBtn">⚡ Ulanishni tekshirish</button>
            <button type="submit" class="cta-btn">💾 Saqlash</button>
          </div>
        </form>
      </div>

      <!-- 2) Telegram bot -->
      <div class="card" style="margin-top: 18px">
        <div class="card-head">
          <div>
            <h3>2️⃣ Telegram bot</h3>
            <p class="sub">Mijoz qo'ng'iroq so'raganda menejerga xabar yuboradi</p>
          </div>
          <span class="chip ${all.TELEGRAM_BOT_USERNAME ? 'chip-pos' : 'chip-warn'}" id="botStatus">
            ${all.TELEGRAM_BOT_USERNAME ? "● Sozlangan" : "▲ Bo'sh"}
          </span>
        </div>
        <form class="admin-form" id="botForm">
          <div class="form-row">
            <label>Bot username</label>
            <input type="text" name="TELEGRAM_BOT_USERNAME" value="${all.TELEGRAM_BOT_USERNAME}"
                   placeholder="logiflow_bot (@ belgisiz)" />
            <p class="muted" style="font-size: 11px; margin-top: 4px">
              @BotFather'dan bot yaratganda berilgan username
            </p>
          </div>
          <div class="form-row">
            <label>Bot token (faqat webhook o'rnatish uchun)</label>
            <input type="password" name="BOT_TOKEN_TEMP" id="botTokenTemp"
                   placeholder="1234567890:ABC…" autocomplete="off" />
            <p class="muted" style="font-size: 11px; margin-top: 4px">
              Bu token bu yerda saqlanmaydi — faqat webhook o'rnatish uchun bir martaga ishlatiladi.
              <strong>Netlify environment variables</strong>ga ham qo'shing
              (<code>TELEGRAM_BOT_TOKEN</code> nomi bilan).
            </p>
          </div>
          <div class="form-row">
            <label>Webhook URL (avtomatik)</label>
            <input type="text" value="${webhookUrl}" readonly style="font-family: 'Space Grotesk', monospace; font-size: 12px" />
          </div>
          <div class="form-actions">
            <button type="button" class="ghost-btn" id="setWebhookBtn">🔗 Webhook'ni o'rnatish</button>
            <button type="button" class="ghost-btn" id="checkWebhookBtn">🔍 Holatni tekshirish</button>
            <button type="submit" class="cta-btn">💾 Saqlash</button>
          </div>
        </form>
      </div>

      <!-- 3) Netlify environment -->
      <div class="card" style="margin-top: 18px">
        <div class="card-head">
          <div>
            <h3>3️⃣ Netlify environment variables</h3>
            <p class="sub">Server tarafidagi sirli kalitlar (faqat 1 marta sozlash kerak)</p>
          </div>
        </div>
        <p class="muted" style="font-size: 13px; margin-bottom: 14px">
          Quyidagilarni Netlify saytingiz sahifasiga qo'shing:<br>
          <strong>Site settings → Build &amp; deploy → Environment → Environment variables</strong>
        </p>
        <div style="display: flex; flex-direction: column; gap: 10px">
          ${[
            { k: 'SUPABASE_URL', v: all.SUPABASE_URL || 'https://xxx.supabase.co' },
            { k: 'SUPABASE_SERVICE_ROLE_KEY', v: 'eyJh… (Supabase → Settings → API → service_role)' },
            { k: 'TELEGRAM_BOT_TOKEN', v: '1234567890:ABC… (@BotFather)' }
          ].map(env => `
            <div class="env-row">
              <div>
                <code style="font-weight: 700">${env.k}</code>
                <div class="muted" style="font-size: 11px">${env.v}</div>
              </div>
              <button class="ghost-btn" data-copy="${env.k}">📋 Nusxalash</button>
            </div>
          `).join('')}
        </div>
        <a class="ghost-btn" style="margin-top: 14px; display: inline-block"
           href="https://app.netlify.com/" target="_blank">↗ Netlify Dashboard</a>
      </div>

      <!-- 4) Sayt va saytlar -->
      <div class="card" style="margin-top: 18px">
        <div class="card-head">
          <div>
            <h3>4️⃣ Umumiy</h3>
            <p class="sub">Sayt nomi va boshqa parametrlar</p>
          </div>
        </div>
        <form class="admin-form" id="generalForm">
          <div class="form-row">
            <label>Sayt nomi</label>
            <input type="text" name="SITE_NAME" value="${all.SITE_NAME}" />
          </div>
          <div class="form-row">
            <label>API yo'li</label>
            <input type="text" name="API_BASE" value="${all.API_BASE}" />
            <p class="muted" style="font-size: 11px; margin-top: 4px">
              Odatda <code>/api</code> qoldiring (Netlify redirect bu yo'lni
              <code>/.netlify/functions/</code> ga yo'naltiradi)
            </p>
          </div>
          <div class="form-actions">
            <button type="submit" class="cta-btn">💾 Saqlash</button>
          </div>
        </form>
      </div>

      <!-- Tezkor havolalar -->
      <div class="card" style="margin-top: 18px">
        <div class="card-head">
          <div><h3>Tezkor havolalar</h3><p class="sub">Boshqa sahifalarga o'tish</p></div>
        </div>
        <div class="activity-list">
          <div class="activity">
            <div class="activity-dot" style="background: var(--grad-1)">→</div>
            <div class="activity-body"><p><strong>Mijoz kabineti</strong></p><p class="meta">Ommaviy sayt</p></div>
            <a class="ghost-btn" href="/" target="_blank">Ochish ↗</a>
          </div>
          <div class="activity">
            <div class="activity-dot" style="background: var(--grad-3)">→</div>
            <div class="activity-body"><p><strong>Operator paneli</strong></p><p class="meta">CRM ichki tizimi</p></div>
            <a class="ghost-btn" href="/operator" target="_blank">Ochish ↗</a>
          </div>
        </div>
      </div>
    `;
  }

  // -----------------------------------------------
  // Settings sahifasidagi formalarni faollashtirish
  // -----------------------------------------------
  function wireSettings() {
    const supaForm = document.getElementById('supaForm');
    const botForm  = document.getElementById('botForm');
    const genForm  = document.getElementById('generalForm');

    supaForm?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      cfg.saveAll({
        SUPABASE_URL: (fd.get('SUPABASE_URL') || '').trim(),
        SUPABASE_ANON_KEY: (fd.get('SUPABASE_ANON_KEY') || '').trim()
      });
      toast('✓ Supabase sozlamalari saqlandi');
      setTimeout(() => route('settings'), 300);
    });

    botForm?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      cfg.saveAll({
        TELEGRAM_BOT_USERNAME: (fd.get('TELEGRAM_BOT_USERNAME') || '').trim().replace(/^@/, '')
      });
      toast('✓ Telegram bot sozlamalari saqlandi');
      setTimeout(() => route('settings'), 300);
    });

    genForm?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      cfg.saveAll({
        SITE_NAME: (fd.get('SITE_NAME') || '').trim(),
        API_BASE: (fd.get('API_BASE') || '/api').trim()
      });
      toast('✓ Saqlandi');
      setTimeout(() => route('settings'), 300);
    });

    document.getElementById('resetBtn')?.addEventListener('click', () => {
      if (confirm('Barcha sozlamalar bosh holatga qaytariladi. Davom etamizmi?')) {
        cfg.reset();
        toast('Sozlamalar tozalandi');
        setTimeout(() => route('settings'), 300);
      }
    });

    // Supabase test
    document.getElementById('testSupaBtn')?.addEventListener('click', async () => {
      const fd = new FormData(supaForm);
      const url = (fd.get('SUPABASE_URL') || '').trim();
      const key = (fd.get('SUPABASE_ANON_KEY') || '').trim();
      if (!url || !key) return toast('URL va kalitni kiriting');
      try {
        const r = await fetch(`${url}/rest/v1/b2b_clients?select=count`, {
          headers: { apikey: key, Authorization: `Bearer ${key}` }
        });
        if (r.ok) toast('✓ Ulanish muvaffaqiyatli');
        else if (r.status === 404) toast('Ulandi, lekin b2b_clients jadvali yo\'q — schema.sql ni ishlatib bo\'lganmisiz?');
        else toast(`Xato: HTTP ${r.status}`);
      } catch (err) {
        toast('Tarmoq xatosi: ' + err.message);
      }
    });

    // Telegram webhook o'rnatish (brauzerdan to'g'ridan-to'g'ri)
    document.getElementById('setWebhookBtn')?.addEventListener('click', async () => {
      const token = document.getElementById('botTokenTemp')?.value.trim();
      if (!token) return toast('Bot tokenni kiriting');
      const webhookUrl = window.location.origin + '/api/telegram';
      try {
        const r = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ url: webhookUrl })
        });
        const j = await r.json();
        if (j.ok) {
          toast('✓ Webhook o\'rnatildi: ' + webhookUrl);
          document.getElementById('botTokenTemp').value = '';
        } else {
          toast('Xato: ' + (j.description || 'noma\'lum'));
        }
      } catch (err) {
        toast('Tarmoq xatosi: ' + err.message);
      }
    });

    document.getElementById('checkWebhookBtn')?.addEventListener('click', async () => {
      const token = document.getElementById('botTokenTemp')?.value.trim();
      if (!token) return toast('Token kiriting (tekshirish uchun ham)');
      try {
        const r = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
        const j = await r.json();
        if (j.ok) {
          const info = j.result;
          alert(
            `Webhook holati:\n\n` +
            `URL: ${info.url || '(o\'rnatilmagan)'}\n` +
            `Kutilayotgan: ${info.pending_update_count || 0}\n` +
            `Oxirgi xato: ${info.last_error_message || '—'}`
          );
        } else {
          toast('Xato: ' + (j.description || 'noma\'lum'));
        }
      } catch (err) {
        toast('Tarmoq xatosi: ' + err.message);
      }
    });

    // Copy buttons
    document.querySelectorAll('[data-copy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.copy;
        navigator.clipboard.writeText(k).then(() => toast(`Nusxalandi: ${k}`));
      });
    });
  }

  // -----------------------------------------------
  function route(section) {
    const fn = SECTIONS[section] || SECTIONS.overview;
    app.style.opacity = 0;
    setTimeout(() => {
      app.innerHTML = fn();
      app.style.transition = 'opacity .4s ease';
      app.style.opacity = 1;
      if (section === 'settings') wireSettings();
    }, 120);
  }

  // ----- Toast (boshqa sahifalardan kelgan -----
  function toast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = `
      position: fixed; bottom: 24px; right: 24px; z-index: 100;
      background: var(--grad-1); color: #fff; font-weight: 600; font-size: 13px;
      padding: 14px 20px; border-radius: 14px;
      box-shadow: 0 20px 50px rgba(107,91,255,.4);
      transform: translateY(20px); opacity: 0;
      transition: all .35s cubic-bezier(.2,.7,.2,1);
    `;
    document.body.appendChild(t);
    requestAnimationFrame(() => { t.style.transform = 'translateY(0)'; t.style.opacity = 1; });
    setTimeout(() => { t.style.opacity = 0; t.style.transform = 'translateY(20px)'; }, 3000);
    setTimeout(() => t.remove(), 3500);
  }
  window.toast = toast;

  document.querySelectorAll('.nav-pill').forEach(p => {
    p.addEventListener('click', e => {
      e.preventDefault();
      document.querySelectorAll('.nav-pill').forEach(x => x.classList.remove('active'));
      p.classList.add('active');
      route(p.dataset.section);
    });
  });

  route('overview');
})();
