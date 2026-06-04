/* ==========================================================
   LogiFlow CRM — Page renderers
========================================================== */

const PAGES = {};

// ---------- helpers ----------
function spark(values, color) {
  const w = 80, h = 30, max = Math.max(...values), min = Math.min(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  return `
    <svg class="kpi-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="g${color}" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="${color}" stop-opacity=".5" />
          <stop offset="1" stop-color="${color}" stop-opacity="0" />
        </linearGradient>
      </defs>
      <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <polygon points="0,${h} ${pts} ${w},${h}" fill="url(#g${color})" />
    </svg>`;
}

function kpiCard(k) {
  const colors = { 1: '#2563eb', 2: '#06b6d4', 3: '#3b82f6', 4: '#4f46e5', 5: '#0ea5e9', 6: '#1e40af' };
  return `
    <div class="kpi tilt" style="--g: var(--grad-${k.grad})">
      <div class="kpi-spot"></div>
      <div class="kpi-icon">${k.icon}</div>
      <p class="kpi-title">${k.title}</p>
      <p class="kpi-value">${k.value}</p>
      <div class="kpi-meta">
        <span class="chip ${k.deltaUp ? 'chip-pos' : 'chip-neg'}">${k.deltaUp ? '▲' : '▼'} ${k.delta}</span>
        <span>${k.meta}</span>
      </div>
      ${spark(k.spark, colors[k.grad] || '#2563eb')}
    </div>`;
}

function deptCard(d) {
  return `
    <div class="dept tilt" style="--g: var(--grad-${d.grad})" data-page="${d.id}-jump">
      <div class="dept-name">${d.name}</div>
      <div class="dept-stat">${d.members}</div>
      <div class="dept-meta">hodim · ${d.openTasks} ochiq vazifa</div>
      <div class="dept-progress"><span style="width:${d.satisfaction}%"></span></div>
      <div class="dept-foot">
        <span>Qoniqish</span>
        <strong>${d.satisfaction}%</strong>
      </div>
      <span class="dept-glyph">${d.glyph}</span>
    </div>`;
}

function activityIcon(grad) {
  return `<div class="activity-dot" style="background: var(--grad-${grad})">⌁</div>`;
}

function ticketCard(t) {
  const from = depById(t.from), to = depById(t.to), p = prio(t.priority);
  return `
    <article class="ticket" style="--g: var(--grad-${t.grad})">
      <div class="ticket-top">
        <span class="ticket-id">${t.id}</span>
        <span class="chip ${p.cls}">${p.label}</span>
      </div>
      <h4 class="ticket-title">${t.title}</h4>
      <p class="ticket-desc">${t.desc}</p>
      <div class="ticket-foot">
        <div class="assignees">
          ${t.assignees.map(a => `<span class="avatar-sm" style="background: var(--grad-${t.grad})">${a}</span>`).join('')}
        </div>
        <div class="muted" style="font-size:11px">
          <strong style="color: var(--ink-soft)">${from.name}</strong> → <strong style="color: var(--ink-soft)">${to.name}</strong>
        </div>
      </div>
    </article>`;
}

// =========================================================
// DASHBOARD
// =========================================================
PAGES.dashboard = function () {
  const kpisHtml   = CRM.kpis.map(kpiCard).join('');
  const deptsHtml  = CRM.departments.map(deptCard).join('');
  const actHtml    = CRM.activity.map(a => `
    <div class="activity">
      ${activityIcon(a.grad)}
      <div class="activity-body">
        <p><strong>${a.who}</strong> ${a.what}</p>
        <p class="meta">${a.type === 'ticket' ? 'Murojaatlar' : a.type === 'call' ? 'Call markaz' : a.type === 'ship' ? 'Logistika' : a.type === 'fin' ? 'Moliya' : "IT bo'limi"}</p>
      </div>
      <span class="activity-time">${a.time}</span>
    </div>`).join('');

  const months = ['Yan','Fev','Mar','Apr','May','Iyn','Iyl','Avg','Sen','Okt','Noy','Dek'];
  const calls = [620, 700, 880, 920, 1100, 1240, 1180, 1320, 1410, 1290, 1380, 1480];
  const maxCalls = Math.max(...calls);
  const barsHtml = calls.map((v, i) => `
    <div class="bar" data-val="${v}" style="height: ${(v/maxCalls)*100}%; --g: var(--grad-${(i%3)+1})"></div>
  `).join('');
  const xHtml = months.map(m => `<span>${m}</span>`).join('');

  return `
    <div class="page-head">
      <div>
        <h2>Boshqaruv paneli</h2>
        <p>Bugun · ${new Date().toLocaleDateString('uz-UZ', { weekday: 'long', day: 'numeric', month: 'long' })} · 4 bo'lim, 100 hodim faol</p>
      </div>
      <div class="tools">
        <span class="chip chip-pos"><span class="status-dot sd-green"></span> Real-time</span>
        <span class="chip chip-info">SLA 96%</span>
      </div>
    </div>

    <div class="kpi-grid">${kpisHtml}</div>

    <div class="grid-2" style="margin-bottom:18px">
      <div class="card">
        <div class="card-head">
          <div>
            <h3>Yil bo'yicha qo'ng'iroqlar dinamikasi</h3>
            <p class="sub">12 oylik o'sish — 138% (o'tgan yilga nisbatan)</p>
          </div>
          <div style="display:flex; gap:6px">
            <span class="chip chip-info">Qo'ng'iroqlar</span>
            <span class="chip">Hafta</span>
            <span class="chip" style="background:var(--grad-1); color:#fff; border:0">Oy</span>
          </div>
        </div>
        <div class="chart-area">
          <div class="bars">${barsHtml}</div>
        </div>
        <div class="chart-x">${xHtml}</div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h3>Bo'limlar bo'yicha murojaatlar</h3>
            <p class="sub">Joriy oy</p>
          </div>
        </div>
        <div class="donut-wrap">
          <div class="donut" style="--p1:35;--p2:28;--p3:22" data-total="71"></div>
          <div class="donut-legend">
            <div class="legend-item"><span class="legend-dot" style="background:var(--c-violet)"></span> Logistika — 35%</div>
            <div class="legend-item"><span class="legend-dot" style="background:var(--c-pink)"></span> Call markaz — 28%</div>
            <div class="legend-item"><span class="legend-dot" style="background:var(--c-mint)"></span> IT bo'limi — 22%</div>
            <div class="legend-item"><span class="legend-dot" style="background:var(--c-amber)"></span> Moliya — 15%</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom:18px">
      <div class="card-head">
        <div>
          <h3>Bo'limlar holati</h3>
          <p class="sub">Real vaqt monitoringi · har 30 soniyada yangilanadi</p>
        </div>
        <span class="chip"><span class="status-dot sd-green"></span> Hammasi onlayn</span>
      </div>
      <div class="dept-grid">${deptsHtml}</div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head">
          <div>
            <h3>So'nggi faollik</h3>
            <p class="sub">Tizim bo'yicha eng so'nggi yangiliklar</p>
          </div>
          <button class="ghost-btn">Hammasi</button>
        </div>
        <div class="activity-list">${actHtml}</div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h3>Tezkor amallar</h3>
            <p class="sub">Eng ko'p qo'llaniladigan funksiyalar</p>
          </div>
        </div>
        <div class="dept-grid" style="grid-template-columns: 1fr 1fr">
          <div class="dept tilt" style="--g: var(--grad-1); min-height: 120px">
            <div class="dept-name">+ Murojaat</div>
            <div class="dept-meta" style="margin-top:18px">Yangi tiket yaratish</div>
            <span class="dept-glyph">+</span>
          </div>
          <div class="dept tilt" style="--g: var(--grad-2); min-height: 120px">
            <div class="dept-name">⊛ Buyurtma</div>
            <div class="dept-meta" style="margin-top:18px">Yuk jo'natma ochish</div>
            <span class="dept-glyph">⊛</span>
          </div>
          <div class="dept tilt" style="--g: var(--grad-3); min-height: 120px">
            <div class="dept-name">☎ Qo'ng'iroq</div>
            <div class="dept-meta" style="margin-top:18px">Operatorga ulanish</div>
            <span class="dept-glyph">☎</span>
          </div>
          <div class="dept tilt" style="--g: var(--grad-6); min-height: 120px">
            <div class="dept-name">⊟ Hisobot</div>
            <div class="dept-meta" style="margin-top:18px">PDF eksport qilish</div>
            <span class="dept-glyph">⊟</span>
          </div>
        </div>
      </div>
    </div>
  `;
};

// =========================================================
// TICKETS — Kanban
// =========================================================
PAGES.tickets = function () {
  const colsHtml = CRM.ticketStatuses.map(st => {
    const items = CRM.tickets.filter(t => t.status === st.id);
    return `
      <div class="col">
        <div class="col-head">
          <h4><span class="dot ${st.color}"></span> ${st.name}</h4>
          <span class="count">${items.length}</span>
        </div>
        ${items.map(ticketCard).join('') || '<div class="empty"><p>Bo&apos;sh</p></div>'}
      </div>`;
  }).join('');

  return `
    <div class="page-head">
      <div>
        <h2>Murojaatlar markazi</h2>
        <p>Bo'limlararo muammolarni boshqarish · ${CRM.tickets.length} ta faol tiket</p>
      </div>
      <div class="tools">
        <span class="chip chip-warn">SLA — 4d 12s</span>
        <button class="ghost-btn">⤓ Filtr</button>
        <button class="cta-btn" onclick="openTicketModal()">+ Yangi murojaat</button>
      </div>
    </div>

    <div class="kpi-grid" style="grid-template-columns: repeat(4, 1fr)">
      <div class="kpi tilt" style="--g: var(--grad-1)">
        <div class="kpi-spot"></div>
        <div class="kpi-icon">★</div>
        <p class="kpi-title">Bugun yaratilgan</p>
        <p class="kpi-value">17</p>
        <div class="kpi-meta"><span class="chip chip-pos">▲ +4</span><span>Kechagiga</span></div>
      </div>
      <div class="kpi tilt" style="--g: var(--grad-3)">
        <div class="kpi-spot"></div>
        <div class="kpi-icon">⌁</div>
        <p class="kpi-title">Shoshilinchlar</p>
        <p class="kpi-value">3</p>
        <div class="kpi-meta"><span class="chip chip-neg">⚠ Diqqat</span><span>~ 1 soatlik</span></div>
      </div>
      <div class="kpi tilt" style="--g: var(--grad-2)">
        <div class="kpi-spot"></div>
        <div class="kpi-icon">⌛</div>
        <p class="kpi-title">Yakunlanish vaqti</p>
        <p class="kpi-value">2.4 soat</p>
        <div class="kpi-meta"><span class="chip chip-pos">▼ -22m</span><span>O'rtacha</span></div>
      </div>
      <div class="kpi tilt" style="--g: var(--grad-6)">
        <div class="kpi-spot"></div>
        <div class="kpi-icon">✓</div>
        <p class="kpi-title">Bu hafta yopilgan</p>
        <p class="kpi-value">84</p>
        <div class="kpi-meta"><span class="chip chip-pos">▲ +12%</span><span>O'tgan haftaga</span></div>
      </div>
    </div>

    <div style="margin-top: 18px">
      <div class="kanban">${colsHtml}</div>
    </div>
  `;
};

// =========================================================
// LOGISTICS
// =========================================================
PAGES.logistics = function () {
  const rows = CRM.shipments.map(s => `
    <tr>
      <td><strong>${s.id}</strong></td>
      <td>${s.route}</td>
      <td><div class="row-flex"><span class="avatar-sm" style="background: var(--grad-3)">${s.driver.split(' ').map(w=>w[0]).join('').slice(0,2)}</span> ${s.driver}</div></td>
      <td><span class="pill">${s.truck}</span></td>
      <td>${s.weight}</td>
      <td>
        <span class="chip ${
          s.status === 'Yetkazildi' ? 'chip-pos' :
          s.status === 'Yo\'lda' ? 'chip-info' :
          s.status === 'Yuklanmoqda' ? 'chip-warn' : ''
        }">${s.status}</span>
      </td>
      <td>${s.eta}</td>
      <td>
        <div class="bar-line" style="width: 100px; --g: var(--grad-1)"><span style="width:${s.progress}%"></span></div>
      </td>
    </tr>
  `).join('');

  const pins = [
    { x: 22, y: 38, label: "Toshkent", grad: 1 },
    { x: 36, y: 56, label: "Samarqand", grad: 3 },
    { x: 50, y: 68, label: "Buxoro", grad: 6 },
    { x: 70, y: 30, label: "Andijon", grad: 2 },
    { x: 78, y: 22, label: "Namangan", grad: 5 },
    { x: 16, y: 76, label: "Xiva", grad: 4 }
  ];
  const pinsHtml = pins.map(p => `
    <div class="pin" style="left:${p.x}%; top:${p.y}%; --g: var(--grad-${p.grad})">
      <div class="head"></div>
      <div class="label">${p.label}</div>
    </div>`).join('');

  return `
    <div class="page-head">
      <div>
        <h2>Logistika boshqaruvi</h2>
        <p>Yo'nalishlar, transport va yuk jo'natmalari · 38 hodim faol</p>
      </div>
      <div class="tools">
        <span class="chip chip-info">${CRM.shipments.filter(s=>s.status==="Yo'lda").length} ta yo'lda</span>
        <button class="ghost-btn">⤓ Eksport</button>
        <button class="cta-btn">+ Yangi yo'nalish</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi tilt" style="--g: var(--grad-1)"><div class="kpi-spot"></div><div class="kpi-icon">⊛</div><p class="kpi-title">Faol yo'nalishlar</p><p class="kpi-value">${CRM.shipments.length}</p><div class="kpi-meta"><span class="chip chip-pos">▲ +5</span><span>Bugun</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-2)"><div class="kpi-spot"></div><div class="kpi-icon">⌖</div><p class="kpi-title">Yetkazildi</p><p class="kpi-value">142</p><div class="kpi-meta"><span class="chip chip-pos">▲ +18</span><span>Bu hafta</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-3)"><div class="kpi-spot"></div><div class="kpi-icon">⌛</div><p class="kpi-title">O'rtacha vaqt</p><p class="kpi-value">5.8 soat</p><div class="kpi-meta"><span class="chip chip-pos">▼ -22m</span><span>Reja: 6.5s</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-6)"><div class="kpi-spot"></div><div class="kpi-icon">⊗</div><p class="kpi-title">Avto parkda</p><p class="kpi-value">28</p><div class="kpi-meta"><span class="chip chip-info">5 ta ko'rikda</span><span>Jami</span></div></div>
    </div>

    <div class="grid-2" style="margin-top: 18px">
      <div class="card">
        <div class="card-head">
          <div><h3>O'zbekiston bo'ylab marshrut xaritasi</h3><p class="sub">Real-vaqt GPS · 6 ta asosiy filial</p></div>
          <span class="chip chip-pos"><span class="status-dot sd-green"></span> Onlayn</span>
        </div>
        <div class="map-shell">${pinsHtml}</div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Top haydovchilar</h3><p class="sub">Bu oydagi reyting</p></div>
        </div>
        <div class="activity-list">
          ${CRM.employees.filter(e=>e.dep==='logistics').slice(0,5).map((e,i)=>`
            <div class="activity">
              <div class="activity-dot" style="background: var(--grad-${(i%6)+1})">${e.init}</div>
              <div class="activity-body">
                <p><strong>${e.name}</strong></p>
                <p class="meta">${e.role}</p>
                <div class="bar-line" style="margin-top:6px; --g: var(--grad-${(i%6)+1})"><span style="width:${e.perf}%"></span></div>
              </div>
              <span class="activity-time">${e.perf}%</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 18px">
      <div class="card-head">
        <div><h3>Faol yuk jo'natmalari</h3><p class="sub">${CRM.shipments.length} ta yozuv</p></div>
      </div>
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr>
            <th>ID</th><th>Yo'nalish</th><th>Haydovchi</th><th>Transport</th><th>Og'irlik</th>
            <th>Holat</th><th>ETA</th><th>Progress</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;
};

// =========================================================
// CALL CENTER
// =========================================================
PAGES.callcenter = function () {
  const rows = CRM.calls.map(c => `
    <tr>
      <td><strong>${c.id}</strong></td>
      <td><div class="row-flex"><span class="avatar-sm" style="background: var(--grad-1)">${c.agent.split(' ').map(w=>w[0]).join('').slice(0,2)}</span> ${c.agent}</div></td>
      <td>${c.client}</td>
      <td>${c.topic}</td>
      <td>${c.duration}</td>
      <td>${'★'.repeat(c.rating)}<span style="opacity:.2">${'★'.repeat(5-c.rating)}</span></td>
      <td><span class="chip ${c.status === 'Yakunlandi' ? 'chip-pos' : 'chip-warn'}">${c.status}</span></td>
    </tr>
  `).join('');

  const operators = CRM.employees.filter(e => e.dep === 'callcenter');
  const onlineOps = operators.filter(o => o.online);

  return `
    <div class="page-head">
      <div>
        <h2>Call markaz boshqaruvi</h2>
        <p>Qo'ng'iroqlar, operatorlar va mijozlar bilan ishlash · 42 operator</p>
      </div>
      <div class="tools">
        <span class="chip chip-pos"><span class="status-dot sd-green"></span> ${onlineOps.length} operator onlayn</span>
        <button class="ghost-btn">⤓ Filtr</button>
        <button class="cta-btn">☎ Qo'ng'iroq</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi tilt" style="--g: var(--grad-1)"><div class="kpi-spot"></div><div class="kpi-icon">☎</div><p class="kpi-title">Bugungi qo'ng'iroqlar</p><p class="kpi-value">1 248</p><div class="kpi-meta"><span class="chip chip-pos">▲ +12.4%</span><span>Kechagiga</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-3)"><div class="kpi-spot"></div><div class="kpi-icon">⌛</div><p class="kpi-title">Navbatda</p><p class="kpi-value">7</p><div class="kpi-meta"><span class="chip chip-warn">~ 1 daqiqa</span><span>Kutish vaqti</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-2)"><div class="kpi-spot"></div><div class="kpi-icon">★</div><p class="kpi-title">O'rtacha baho</p><p class="kpi-value">4.7 / 5</p><div class="kpi-meta"><span class="chip chip-pos">▲ +0.2</span><span>Bu oy</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-6)"><div class="kpi-spot"></div><div class="kpi-icon">⌀</div><p class="kpi-title">Konversiya</p><p class="kpi-value">68%</p><div class="kpi-meta"><span class="chip chip-pos">▲ +4%</span><span>Sotuv → buyurtma</span></div></div>
    </div>

    <div class="grid-2" style="margin-top: 18px">
      <div class="card">
        <div class="card-head">
          <div><h3>Operatorlar holati</h3><p class="sub">Real-vaqt</p></div>
        </div>
        <div class="activity-list">
          ${operators.map((o,i)=>`
            <div class="activity">
              <div class="activity-dot" style="background: var(--grad-${(i%6)+1}); position:relative">
                ${o.init}
                <span class="status-dot ${o.online?'sd-green':'sd-rose'}" style="position:absolute; bottom:-2px; right:-2px; border:2px solid var(--bg); width:10px; height:10px"></span>
              </div>
              <div class="activity-body">
                <p><strong>${o.name}</strong></p>
                <p class="meta">${o.role} · ${o.online ? "Faol qo'ng'iroqda" : "Oflayn"}</p>
              </div>
              <span class="activity-time">${o.perf}%</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Soatlik qo'ng'iroqlar</h3><p class="sub">Bugun · 09:00 — 18:00</p></div>
        </div>
        <div class="chart-area">
          <div class="bars" style="grid-template-columns: repeat(10, 1fr)">
            ${[42,68,89,94,76,108,124,98,86,72].map((v,i)=>`
              <div class="bar" data-val="${v}" style="height: ${(v/124)*100}%; --g: var(--grad-${(i%6)+1})"></div>
            `).join('')}
          </div>
        </div>
        <div class="chart-x" style="grid-template-columns: repeat(10, 1fr)">
          ${['09','10','11','12','13','14','15','16','17','18'].map(h=>`<span>${h}</span>`).join('')}
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 18px">
      <div class="card-head">
        <div><h3>So'nggi qo'ng'iroqlar</h3><p class="sub">CRM jurnali</p></div>
      </div>
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr><th>ID</th><th>Operator</th><th>Mijoz</th><th>Mavzu</th><th>Davom etish</th><th>Baho</th><th>Holat</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;
};

// =========================================================
// IT
// =========================================================
PAGES.it = function () {
  const itStaff = CRM.employees.filter(e => e.dep === 'it');
  const services = CRM.itServices.map((s, i) => `
    <div class="activity">
      <div class="activity-dot" style="background: var(--grad-${(i%6)+1})">⊡</div>
      <div class="activity-body">
        <p><strong>${s.name}</strong></p>
        <p class="meta">Uptime: ${s.uptime}% · Yuklama: ${s.load}%</p>
        <div class="bar-line" style="margin-top:6px; --g: var(--grad-${s.load > 80 ? 3 : 2})"><span style="width:${s.load}%"></span></div>
      </div>
      <span class="chip ${s.status === 'online' ? 'chip-pos' : 'chip-warn'}">${s.status === 'online' ? '● Online' : '▲ Diqqat'}</span>
    </div>
  `).join('');

  const itTickets = CRM.tickets.filter(t => t.to === 'it' || t.from === 'it').slice(0, 6);

  return `
    <div class="page-head">
      <div>
        <h2>IT bo'limi</h2>
        <p>Tizim monitoringi, infratuzilma va texnik yordam · 11 mutaxassis</p>
      </div>
      <div class="tools">
        <span class="chip chip-pos"><span class="status-dot sd-green"></span> 4 / 6 onlayn</span>
        <button class="ghost-btn">⤓ Loglar</button>
        <button class="cta-btn">+ Tiket</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi tilt" style="--g: var(--grad-2)"><div class="kpi-spot"></div><div class="kpi-icon">⊡</div><p class="kpi-title">Tizim uptime</p><p class="kpi-value">99.94%</p><div class="kpi-meta"><span class="chip chip-pos">▲ Sog'lom</span><span>30 kun</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-1)"><div class="kpi-spot"></div><div class="kpi-icon">⌬</div><p class="kpi-title">Server load</p><p class="kpi-value">56%</p><div class="kpi-meta"><span class="chip chip-info">Normal</span><span>CPU + RAM o'rtacha</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-3)"><div class="kpi-spot"></div><div class="kpi-icon">⚠</div><p class="kpi-title">Ogohlantirishlar</p><p class="kpi-value">2</p><div class="kpi-meta"><span class="chip chip-warn">Diqqat</span><span>Backup to'lib qolyapti</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-6)"><div class="kpi-spot"></div><div class="kpi-icon">✓</div><p class="kpi-title">Hal qilingan tiketlar</p><p class="kpi-value">38</p><div class="kpi-meta"><span class="chip chip-pos">▲ +6</span><span>Bu hafta</span></div></div>
    </div>

    <div class="grid-2" style="margin-top: 18px">
      <div class="card">
        <div class="card-head">
          <div><h3>Tizim xizmatlari holati</h3><p class="sub">Avto-monitoring · 30 soniyada bir</p></div>
        </div>
        <div class="activity-list">${services}</div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>IT mutaxassislar</h3><p class="sub">Joriy holat</p></div>
        </div>
        <div class="activity-list">
          ${itStaff.map((e,i)=>`
            <div class="activity">
              <div class="activity-dot" style="background: var(--grad-${(i%6)+1})">${e.init}</div>
              <div class="activity-body">
                <p><strong>${e.name}</strong></p>
                <p class="meta">${e.role}</p>
              </div>
              <span class="chip ${e.online?'chip-pos':''}"><span class="status-dot ${e.online?'sd-green':'sd-rose'}"></span> ${e.online?'Onlayn':'Oflayn'}</span>
            </div>
          `).join('')}
        </div>
        <div class="card" style="margin-top: 14px; background: var(--card-2)">
          <h3 style="font-size: 14px">IT bo'limidagi murojaatlar</h3>
          <p class="muted" style="margin-top: 6px">Sizga yuborilgan vazifalar</p>
          <div style="display:flex; flex-direction: column; gap: 10px; margin-top: 12px">
            ${itTickets.map(t => `
              <div class="ticket" style="--g: var(--grad-${t.grad})">
                <div class="ticket-top">
                  <span class="ticket-id">${t.id}</span>
                  <span class="chip ${prio(t.priority).cls}">${prio(t.priority).label}</span>
                </div>
                <h4 class="ticket-title">${t.title}</h4>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
};

// =========================================================
// FINANCE
// =========================================================
PAGES.finance = function () {
  const months = ['Yan','Fev','Mar','Apr','May','Iyn','Iyl','Avg','Sen','Okt','Noy','Dek'];
  const maxF = Math.max(...CRM.finance.income);
  const incBars = CRM.finance.income.map((v, i) => `
    <div style="display:flex; flex-direction: column; gap:3px; height: 100%; justify-content: end">
      <div class="bar" data-val="${v}" style="height: ${(v/maxF)*100}%; --g: var(--grad-1)"></div>
      <div class="bar" data-val="${CRM.finance.expense[i]}" style="height: ${(CRM.finance.expense[i]/maxF)*100}%; --g: var(--grad-3); opacity:.85"></div>
    </div>
  `).join('');
  const xHtml = months.map(m => `<span>${m}</span>`).join('');

  const rows = CRM.finance.invoices.map(inv => `
    <tr>
      <td><strong>${inv.id}</strong></td>
      <td>${inv.client}</td>
      <td><strong>${inv.amount} so'm</strong></td>
      <td>${inv.due}</td>
      <td>
        <span class="chip ${
          inv.status === "To'langan" ? 'chip-pos' :
          inv.status === 'Kechikkan' ? 'chip-neg' : 'chip-warn'
        }">${inv.status}</span>
      </td>
    </tr>`).join('');

  return `
    <div class="page-head">
      <div>
        <h2>Moliya bo'limi</h2>
        <p>Hisob-kitob, to'lovlar va moliyaviy tahlil · 9 mutaxassis</p>
      </div>
      <div class="tools">
        <span class="chip chip-pos">+8.2% YoY</span>
        <button class="ghost-btn">⤓ PDF</button>
        <button class="cta-btn">+ Hisob</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi tilt" style="--g: var(--grad-6)"><div class="kpi-spot"></div><div class="kpi-icon">₿</div><p class="kpi-title">Oylik aylanma</p><p class="kpi-value">12.4 mlrd</p><div class="kpi-meta"><span class="chip chip-pos">▲ +14%</span><span>so'm</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-2)"><div class="kpi-spot"></div><div class="kpi-icon">⊕</div><p class="kpi-title">Sof foyda</p><p class="kpi-value">3.8 mlrd</p><div class="kpi-meta"><span class="chip chip-pos">30.6% margin</span><span>so'm</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-3)"><div class="kpi-spot"></div><div class="kpi-icon">⌖</div><p class="kpi-title">Kutilayotgan to'lov</p><p class="kpi-value">412 mln</p><div class="kpi-meta"><span class="chip chip-warn">8 hisob</span><span>so'm</span></div></div>
      <div class="kpi tilt" style="--g: var(--grad-1)"><div class="kpi-spot"></div><div class="kpi-icon">⊟</div><p class="kpi-title">Kechikkanlar</p><p class="kpi-value">42.3 mln</p><div class="kpi-meta"><span class="chip chip-neg">1 hisob</span><span>so'm</span></div></div>
    </div>

    <div class="grid-2" style="margin-top: 18px">
      <div class="card">
        <div class="card-head">
          <div><h3>Daromad va xarajat dinamikasi</h3><p class="sub">12 oylik · 2026</p></div>
          <div style="display:flex; gap:8px">
            <span class="legend-item"><span class="legend-dot" style="background: var(--c-violet)"></span> Daromad</span>
            <span class="legend-item"><span class="legend-dot" style="background: var(--c-coral)"></span> Xarajat</span>
          </div>
        </div>
        <div class="chart-area">
          <div style="display:grid; grid-template-columns: repeat(12, 1fr); gap: 10px; align-items: end; height: 100%">${incBars}</div>
        </div>
        <div class="chart-x">${xHtml}</div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>To'lov tarkibi</h3><p class="sub">Bu oy</p></div>
        </div>
        <div class="donut-wrap">
          <div class="donut" style="--p1:48;--p2:24;--p3:18" data-total="100%"></div>
          <div class="donut-legend">
            <div class="legend-item"><span class="legend-dot" style="background:var(--c-violet)"></span> Naqd — 48%</div>
            <div class="legend-item"><span class="legend-dot" style="background:var(--c-pink)"></span> Plastik — 24%</div>
            <div class="legend-item"><span class="legend-dot" style="background:var(--c-mint)"></span> Bank o'tkazma — 18%</div>
            <div class="legend-item"><span class="legend-dot" style="background:var(--c-amber)"></span> Onlayn — 10%</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 18px">
      <div class="card-head">
        <div><h3>So'nggi hisob-fakturalar</h3><p class="sub">${CRM.finance.invoices.length} ta yozuv</p></div>
      </div>
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr><th>ID</th><th>Mijoz</th><th>Summa</th><th>Muddat</th><th>Holat</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;
};

// =========================================================
// B2B KEY ACCOUNT MANAGEMENT
// =========================================================
PAGES.b2b = function () {
  const portfolio = b2bPortfolioGrowth();
  const revenue   = b2bRevenueTotals();
  const kpi       = b2bManagerBonus();
  const pending   = b2bPendingRequests();
  const mgr       = CRM.b2bManager;

  const selectedId = (window._b2bSelected) || pending[0]?.clientId || CRM.b2bClients[0].id;
  const client = b2bClientById(selectedId) || CRM.b2bClients[0];
  const segMeta = CRM.b2bSegments[client.segment];

  // Mijozlarni sotib olish hajmi o'sishi bo'yicha tartiblash
  const ranked = [...CRM.b2bClients].sort((a, b) => b2bGrowthPct(b) - b2bGrowthPct(a));

  const requestsHtml = pending.length ? pending.map(r => {
    const c = b2bClientById(r.clientId);
    const p = prio(r.priority);
    const isActive = r.clientId === selectedId;
    return `
      <div class="activity b2b-req ${isActive ? 'b2b-req-active' : ''}" onclick="selectB2BClient('${c.id}')">
        <div class="activity-dot" style="background: var(--grad-${c.grad})">${c.init}</div>
        <div class="activity-body">
          <p><strong>${c.name}</strong> <span class="muted" style="font-size:11px">· ${c.company}</span></p>
          <p class="meta">${r.reason}</p>
          <div style="display:flex; gap:6px; margin-top:6px; align-items:center">
            <span class="chip ${p.cls}" style="font-size:10px; padding:2px 8px">${p.label}</span>
            <span class="muted" style="font-size:11px">${r.created}</span>
          </div>
        </div>
        <button class="cta-btn" style="padding:8px 12px; font-size:11px" onclick="event.stopPropagation(); resolveB2BRequest('${r.id}')">☎ Qo'ng'iroq</button>
      </div>`;
  }).join('') : `<div class="empty" style="padding: 40px"><p>Yangi so'rovlar yo'q · barchasi hal qilindi 🎉</p></div>`;

  // Client tafsilot kartochkasi: 12 oylik soxta dinamika
  const months = ['Iyl','Avg','Sen','Okt','Noy','Dek','Yan','Fev','Mar','Apr','May','Iyn'];
  const synth = months.map((_, i) => {
    const t = i / (months.length - 1);
    const base = client.prevVolume;
    const noise = Math.sin((client.id.charCodeAt(4) + i) * 1.7) * (base * 0.08);
    const target = client.currVolume;
    return Math.round(base + (target - base) * t + noise);
  });
  const maxV = Math.max(...synth);
  const barsHtml = synth.map((v, i) => `
    <div class="bar" data-val="${v}" style="height: ${(v/maxV)*100}%; --g: var(--grad-${client.grad})"></div>
  `).join('');
  const xHtml = months.map(m => `<span>${m}</span>`).join('');

  const cg = b2bGrowthPct(client);
  const cgChip = cg >= 0 ? `<span class="chip chip-pos">▲ +${cg.toFixed(1)}%</span>` : `<span class="chip chip-neg">▼ ${cg.toFixed(1)}%</span>`;

  // Top 5 ranked clients
  const rankedHtml = ranked.slice(0, 6).map((c, i) => {
    const g = b2bGrowthPct(c);
    const gChip = g >= 0 ? `<span class="chip chip-pos" style="font-size:10px">▲ ${g.toFixed(1)}%</span>`
                         : `<span class="chip chip-neg" style="font-size:10px">▼ ${g.toFixed(1)}%</span>`;
    return `
      <div class="activity" onclick="selectB2BClient('${c.id}')" style="cursor:pointer">
        <div class="activity-dot" style="background: var(--grad-${c.grad})">${c.init}</div>
        <div class="activity-body">
          <p><strong>${c.name}</strong></p>
          <p class="meta">${c.company} · ${c.segment}</p>
        </div>
        ${gChip}
      </div>`;
  }).join('');

  // Update sidebar badge
  setTimeout(() => {
    const badge = document.getElementById('b2bBadge');
    if (badge) {
      badge.textContent = pending.length || '';
      badge.style.display = pending.length ? '' : 'none';
    }
  }, 50);

  const fmt = (n) => n.toLocaleString('uz-UZ');

  return `
    <div class="page-head">
      <div>
        <h2>B2B Key Account Management</h2>
        <p>${mgr.name} · ${mgr.role} · ${mgr.portfolio} ta VIP mijoz biriktirilgan</p>
      </div>
      <div class="tools">
        <span class="chip ${kpi.growth >= kpi.target ? 'chip-pos' : 'chip-warn'}">
          ${kpi.growth >= 0 ? '▲' : '▼'} ${kpi.growth.toFixed(1)}% o'sish · maqsad ${kpi.target}%
        </span>
        <button class="ghost-btn">⤓ Portfolio eksport</button>
        <button class="cta-btn">+ Yangi mijoz biriktirish</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi tilt" style="--g: var(--grad-4)">
        <div class="kpi-spot"></div><div class="kpi-icon">♛</div>
        <p class="kpi-title">Portfel hajmi (ton)</p>
        <p class="kpi-value">${fmt(portfolio.curr)}</p>
        <div class="kpi-meta">
          <span class="chip ${portfolio.pct >= 0 ? 'chip-pos' : 'chip-neg'}">
            ${portfolio.pct >= 0 ? '▲' : '▼'} ${portfolio.pct.toFixed(1)}%
          </span>
          <span>O'tgan oyga · ${fmt(portfolio.prev)} t edi</span>
        </div>
      </div>
      <div class="kpi tilt" style="--g: var(--grad-6)">
        <div class="kpi-spot"></div><div class="kpi-icon">₿</div>
        <p class="kpi-title">Portfel aylanmasi</p>
        <p class="kpi-value">${fmt(revenue.curr)} mln</p>
        <div class="kpi-meta">
          <span class="chip ${revenue.pct >= 0 ? 'chip-pos' : 'chip-neg'}">
            ${revenue.pct >= 0 ? '▲' : '▼'} ${revenue.pct.toFixed(1)}%
          </span>
          <span>so'm · oylik</span>
        </div>
      </div>
      <div class="kpi tilt" style="--g: var(--grad-3)">
        <div class="kpi-spot"></div><div class="kpi-icon">☎</div>
        <p class="kpi-title">Navbatdagi qo'ng'iroqlar</p>
        <p class="kpi-value">${pending.length}</p>
        <div class="kpi-meta">
          <span class="chip ${pending.some(r => r.priority==='urgent') ? 'chip-neg' : 'chip-info'}">
            ${pending.filter(r=>r.priority==='urgent'||r.priority==='high').length} ta muhim
          </span>
          <span>Mijoz so'rovlari</span>
        </div>
      </div>
      <div class="kpi tilt" style="--g: var(--grad-1)">
        <div class="kpi-spot"></div><div class="kpi-icon">✦</div>
        <p class="kpi-title">Sizning bonusingiz</p>
        <p class="kpi-value">${fmt(Math.round(kpi.bonus / 1_000_000))} mln</p>
        <div class="kpi-meta">
          <span class="chip ${kpi.growth >= kpi.target ? 'chip-pos' : 'chip-warn'}">
            ${kpi.growth >= kpi.target ? '✓ Maqsadda' : 'Maqsadgacha ' + (kpi.target - kpi.growth).toFixed(1) + '%'}
          </span>
          <span>so'm · avto-hisob</span>
        </div>
      </div>
    </div>

    <div class="b2b-grid">
      <!-- LEFT: Call requests queue -->
      <div class="card">
        <div class="card-head">
          <div>
            <h3>Mijoz qo'ng'iroq so'rovlari</h3>
            <p class="sub">"Menejerga ulaning" tugmasi orqali · jonli navbat</p>
          </div>
          <span class="chip chip-warn"><span class="status-dot sd-amber"></span> ${pending.length} kutilmoqda</span>
        </div>
        <div class="activity-list b2b-req-list">${requestsHtml}</div>
      </div>

      <!-- RIGHT: Selected client profile + KPI chart -->
      <div class="card">
        <div class="card-head">
          <div style="display:flex; align-items:center; gap:14px">
            <div class="avatar-sm" style="width:48px; height:48px; font-size:16px; background: var(--grad-${client.grad})">${client.init}</div>
            <div>
              <h3>${client.name}</h3>
              <p class="sub">${client.company} ·
                <span class="chip" style="background: ${segMeta.color}22; color: ${segMeta.color}; border:0; font-size:10px">${client.segment}</span>
                · ${client.id}
              </p>
            </div>
          </div>
          <button class="cta-btn">☎ Bog'lanish</button>
        </div>

        <div class="b2b-profile">
          <div class="b2b-row">
            <span class="muted">Maxsus ehtiyojlar</span>
            <strong>${client.needs}</strong>
          </div>
          <div class="b2b-row">
            <span class="muted">Ideal narx shkalasi</span>
            <strong>${client.idealPrice}</strong>
          </div>
          <div class="b2b-row">
            <span class="muted">Oxirgi bog'lanish</span>
            <strong>${client.lastContact}</strong>
          </div>
          <div class="b2b-row">
            <span class="muted">Oylik o'sish</span>
            <strong>${cgChip} (${client.prevVolume} → ${client.currVolume} ton)</strong>
          </div>
        </div>

        <div class="card-head" style="margin-top: 14px; padding: 0">
          <div>
            <h3 style="font-size: 14px">Yuk hajmi · 12 oylik dinamika</h3>
            <p class="sub">Ton · o'tgan yildan beri</p>
          </div>
          <span class="legend-item"><span class="legend-dot" style="background: var(--c-violet)"></span> Hajm</span>
        </div>
        <div class="chart-area" style="height: 140px">
          <div class="bars">${barsHtml}</div>
        </div>
        <div class="chart-x">${xHtml}</div>
      </div>
    </div>

    <div class="grid-2" style="margin-top: 18px">
      <div class="card">
        <div class="card-head">
          <div>
            <h3>Avtomatik KPI hisoblovchi</h3>
            <p class="sub">Portfeldagi har bir mijozning oylik o'sishi sizning bonusingizga qo'shiladi</p>
          </div>
        </div>
        <div class="b2b-kpi">
          <div class="b2b-kpi-row">
            <span class="muted">Bazaviy bonus</span>
            <strong>${fmt(mgr.baseBonus)} so'm</strong>
          </div>
          <div class="b2b-kpi-row">
            <span class="muted">Portfel o'sishi (${kpi.growth.toFixed(2)}%)</span>
            <strong style="color: var(--c-mint)">+ ${fmt(Math.round(Math.max(0, kpi.growth) * mgr.kpiPerPercent))} so'm</strong>
          </div>
          <div class="b2b-kpi-row b2b-kpi-total">
            <span><strong>Jami bonus</strong></span>
            <strong style="font-size: 18px; background: var(--grad-1); -webkit-background-clip: text; background-clip: text; color: transparent">${fmt(Math.round(kpi.bonus))} so'm</strong>
          </div>
          <div class="b2b-progress">
            <div class="muted" style="font-size: 11px; margin-bottom: 6px">Maqsad: ${kpi.target}% portfel o'sishi</div>
            <div class="bar-line" style="--g: var(--grad-1)">
              <span style="width: ${Math.min(100, (kpi.growth / kpi.target) * 100).toFixed(0)}%"></span>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h3>Top 6 o'sayotgan mijozlar</h3>
            <p class="sub">Oylik o'sish bo'yicha tartibda</p>
          </div>
        </div>
        <div class="activity-list">${rankedHtml}</div>
      </div>
    </div>
  `;
};

// Interaktiv yordamchilar
function selectB2BClient(id) {
  window._b2bSelected = id;
  if (typeof PAGES.b2b === 'function') {
    const host = document.getElementById('pageHost');
    if (host) host.innerHTML = PAGES.b2b();
  }
}
function resolveB2BRequest(reqId) {
  const r = CRM.callRequests.find(x => x.id === reqId);
  if (!r) return;
  r.status = 'resolved';
  if (window.toast) window.toast(`So'rov ${reqId} — qo'ng'iroq amalga oshirildi`);
  selectB2BClient(window._b2bSelected || r.clientId);
}

// =========================================================
// EMPLOYEES
// =========================================================
PAGES.employees = function () {
  const grouped = {};
  CRM.employees.forEach(e => {
    grouped[e.dep] = grouped[e.dep] || [];
    grouped[e.dep].push(e);
  });

  const sections = CRM.departments.map(d => {
    const emps = grouped[d.id] || [];
    return `
      <div class="card">
        <div class="card-head">
          <div>
            <h3 style="display:flex; align-items:center; gap:10px">
              <span class="avatar-sm" style="background: var(--grad-${d.grad}); width: 34px; height: 34px; font-size: 13px">${d.glyph}</span>
              ${d.name}
            </h3>
            <p class="sub">${emps.length} hodim · ${d.desc}</p>
          </div>
          <span class="chip chip-info">${emps.filter(e=>e.online).length} onlayn</span>
        </div>
        <div class="grid-3">
          ${emps.map((e, i) => `
            <div class="card tilt" style="background: var(--card-2); padding: 16px;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div class="avatar-sm" style="width: 44px; height: 44px; font-size: 14px; background: var(--grad-${((i+d.grad)%6)+1}); position: relative;">
                  ${e.init}
                  <span class="status-dot ${e.online?'sd-green':'sd-rose'}" style="position:absolute; bottom:-2px; right:-2px; border:2px solid var(--bg); width:10px; height:10px"></span>
                </div>
                <div style="flex:1; min-width:0">
                  <strong style="font-size: 13px; display:block">${e.name}</strong>
                  <span class="muted">${e.role}</span>
                </div>
              </div>
              <div style="margin-top: 12px; display:flex; align-items:center; gap: 8px;">
                <div class="bar-line" style="flex:1; --g: var(--grad-${((i+d.grad)%6)+1})"><span style="width:${e.perf}%"></span></div>
                <strong style="font-size: 12px">${e.perf}%</strong>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('<div style="height: 18px"></div>');

  return `
    <div class="page-head">
      <div>
        <h2>Hodimlar</h2>
        <p>Tashkilot tarkibi · ${CRM.employees.length} hodim 4 bo'limda</p>
      </div>
      <div class="tools">
        <button class="ghost-btn">⤓ Eksport</button>
        <button class="cta-btn">+ Hodim qo'shish</button>
      </div>
    </div>
    ${sections}
  `;
};

// =========================================================
// REPORTS
// =========================================================
PAGES.reports = function () {
  return `
    <div class="page-head">
      <div>
        <h2>Hisobotlar</h2>
        <p>Tahliliy hisobotlar va statistika · PDF / Excel eksport</p>
      </div>
      <div class="tools">
        <button class="cta-btn">+ Yangi hisobot</button>
      </div>
    </div>

    <div class="dept-grid">
      ${[
        { name: "Logistika oylik", glyph: "⊛", grad: 1, meta: "May 2026 · 24 sahifa" },
        { name: "Call markaz KPI", glyph: "☎", grad: 3, meta: "Bugun · jonli ma'lumot" },
        { name: "Moliyaviy hisobot", glyph: "₿", grad: 6, meta: "I-chorak 2026 · audit" },
        { name: "IT infratuzilma", glyph: "⊡", grad: 2, meta: "Haftalik · uptime" },
        { name: "Mijozlar tahlili", glyph: "⊜", grad: 4, meta: "NPS & loyallik" },
        { name: "Hodimlar samaradorligi", glyph: "⊞", grad: 5, meta: "100 hodim bo'yicha" },
        { name: "Marshrutlar effektivligi", glyph: "⌖", grad: 3, meta: "Yo'qotishlar tahlili" },
        { name: "Murojaatlar tarixi", glyph: "✦", grad: 1, meta: "12 oy · trendlar" }
      ].map(r => `
        <div class="dept tilt" style="--g: var(--grad-${r.grad})">
          <div class="dept-name">${r.name}</div>
          <div class="dept-meta" style="margin-top: 18px">${r.meta}</div>
          <span class="dept-glyph">${r.glyph}</span>
          <div class="dept-foot" style="margin-top: auto">
            <span>PDF · Excel</span>
            <strong>⤓ Yuklash</strong>
          </div>
        </div>
      `).join('')}
    </div>
  `;
};

// =========================================================
// SETTINGS
// =========================================================
PAGES.settings = function () {
  return `
    <div class="page-head">
      <div>
        <h2>Sozlamalar</h2>
        <p>Tizim, hisob va integratsiya parametrlari</p>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head">
          <div><h3>Hisob ma'lumotlari</h3><p class="sub">Profil va kirish</p></div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <div class="form-row"><label>To'liq ism</label><input type="text" value="Abdullayev Samandar" /></div>
          <div class="form-row"><label>Lavozim</label><input type="text" value="Bosh administrator" /></div>
          <div class="form-row"><label>Elektron pochta</label><input type="email" value="abdullayevsamandar0115@gmail.com" /></div>
          <div class="form-row"><label>Telefon</label><input type="text" value="+998 90 000 00 00" /></div>
          <div class="form-actions"><button class="cta-btn">Saqlash</button></div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Tizim sozlamalari</h3><p class="sub">Umumiy ko'rinish va xulq</p></div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 18px;">
          <div class="activity">
            <div class="activity-dot" style="background: var(--grad-1)">☼</div>
            <div class="activity-body">
              <p><strong>Mavzu rejimi</strong></p>
              <p class="meta">Yorug' yoki qorong'i</p>
            </div>
            <button class="ghost-btn" onclick="document.getElementById('themeBtn').click()">O'zgartirish</button>
          </div>
          <div class="activity">
            <div class="activity-dot" style="background: var(--grad-2)">⚐</div>
            <div class="activity-body">
              <p><strong>Til</strong></p>
              <p class="meta">Interfeys tili</p>
            </div>
            <span class="chip chip-info">O'zbekcha</span>
          </div>
          <div class="activity">
            <div class="activity-dot" style="background: var(--grad-3)">♨</div>
            <div class="activity-body">
              <p><strong>Bildirishnomalar</strong></p>
              <p class="meta">Push, email va SMS</p>
            </div>
            <span class="chip chip-pos">Yoqilgan</span>
          </div>
          <div class="activity">
            <div class="activity-dot" style="background: var(--grad-6)">⊕</div>
            <div class="activity-body">
              <p><strong>Ikki bosqichli autentifikatsiya</strong></p>
              <p class="meta">Qo'shimcha himoya</p>
            </div>
            <span class="chip chip-pos">Faol</span>
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 18px">
      <div class="card-head">
        <div><h3>Integratsiyalar</h3><p class="sub">Tashqi tizimlar bilan ulanish</p></div>
      </div>
      <div class="grid-3">
        ${[
          { name: "Telegram bot", grad: 2, status: "Faol" },
          { name: "1C buxgalteriya", grad: 6, status: "Faol" },
          { name: "Google Maps", grad: 1, status: "Faol" },
          { name: "SMS gateway", grad: 3, status: "Faol" },
          { name: "GPS tracker", grad: 5, status: "Faol" },
          { name: "Click / Payme", grad: 4, status: "Faol" }
        ].map(i => `
          <div class="card tilt" style="background: var(--card-2)">
            <div style="display:flex; align-items:center; justify-content: space-between">
              <div style="display:flex; align-items:center; gap:10px">
                <div class="avatar-sm" style="background: var(--grad-${i.grad}); width:36px; height:36px">⊕</div>
                <strong>${i.name}</strong>
              </div>
              <span class="chip chip-pos"><span class="status-dot sd-green"></span> ${i.status}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
};
