// Telegram bot uchun yordamchi funksiyalar
// BOT_TOKEN environment variable orqali olinadi.

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API = TOKEN ? `https://api.telegram.org/bot${TOKEN}` : null;

export async function tgSend(chatId, text, opts = {}) {
  if (!API) {
    console.warn('[telegram] TELEGRAM_BOT_TOKEN o\'rnatilmagan');
    return { ok: false, reason: 'no_token' };
  }
  const body = {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...opts
  };
  const r = await fetch(`${API}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  return r.json();
}

export function tgInlineKeyboard(rows) {
  return { reply_markup: { inline_keyboard: rows } };
}

export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function fmtCallRequest({ client, reason, priority, id }) {
  const flag = priority === 'urgent' ? '🚨' : priority === 'high' ? '⚠️' : '📞';
  return [
    `${flag} <b>Yangi qo'ng'iroq so'rovi</b>`,
    ``,
    `👤 <b>${escapeHtml(client?.name || 'Mijoz')}</b>`,
    client?.company ? `🏢 ${escapeHtml(client.company)}` : null,
    ``,
    `📝 ${escapeHtml(reason || '—')}`,
    `🏷 Muhimlik: <b>${escapeHtml(priority)}</b>`,
    ``,
    `<i>So'rov ID: ${escapeHtml(id)}</i>`
  ].filter(Boolean).join('\n');
}
