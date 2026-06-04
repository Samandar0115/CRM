/* =========================================================
   LogiFlow CRM — Brauzer tarafidagi konfiguratsiya
   ---------------------------------------------------------
   Sozlamalar: admin panelidan kiritiladi va localStorage'ga
   saqlanadi. Bu fayldagi DEFAULTS — birinchi marta ishga
   tushganda boshlang'ich qiymatlar.
========================================================= */

const DEFAULTS = {
  SUPABASE_URL: '',          // https://xxx.supabase.co
  SUPABASE_ANON_KEY: '',     // public anon key
  API_BASE: '/api',          // Netlify Functions
  TELEGRAM_BOT_USERNAME: '', // @ belgisiz, masalan: logiflow_bot
  SITE_NAME: 'LogiFlow CRM'
};

const STORAGE_KEY = 'logiflow-settings';

function loadOverrides() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function getAll() {
  return { ...DEFAULTS, ...loadOverrides() };
}

function get(key) {
  const o = loadOverrides();
  if (o[key] !== undefined && o[key] !== '') return o[key];
  return DEFAULTS[key];
}

function saveAll(obj) {
  const cur = loadOverrides();
  const next = { ...cur, ...obj };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  // boshqa sahifalardagi instanslarga signal
  window.dispatchEvent(new CustomEvent('logiflow-config-changed', { detail: next }));
  return next;
}

function reset() {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent('logiflow-config-changed', { detail: DEFAULTS }));
}

window.LOGIFLOW_CONFIG = {
  ...getAll(),
  get,
  getAll,
  saveAll,
  reset
};
