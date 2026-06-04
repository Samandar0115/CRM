// POST /api/call-request
// Mijoz "Menejerga qo'ng'iroq qiling" tugmasini bosganda chaqiriladi.
// Supabase ga yozadi va menejerga Telegram orqali xabar yuboradi.

import { supabase } from './_supabase.mjs';
import { tgSend, tgInlineKeyboard, fmtCallRequest } from './_telegram.mjs';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type'
};

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }
  if (req.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405);
  }

  let body;
  try { body = await req.json(); } catch { return json({ error: 'bad_json' }, 400); }

  const { client_id, reason, priority = 'medium' } = body;
  if (!client_id || !reason) {
    return json({ error: 'client_id va reason majburiy' }, 400);
  }
  if (!['low', 'medium', 'high', 'urgent'].includes(priority)) {
    return json({ error: 'invalid_priority' }, 400);
  }

  // Mijozni va uning menejerini topish
  const { data: client, error: cErr } = await supabase
    .from('b2b_clients')
    .select('id, name, company, manager_id, segment, managers ( id, name, telegram_chat_id )')
    .eq('id', client_id)
    .single();

  if (cErr || !client) {
    return json({ error: 'client_not_found' }, 404);
  }

  // So'rovni yozish
  const { data: cr, error: rErr } = await supabase
    .from('call_requests')
    .insert({
      client_id,
      manager_id: client.manager_id,
      reason,
      priority,
      status: 'pending',
      channel: 'web'
    })
    .select()
    .single();

  if (rErr) {
    return json({ error: 'db_error', detail: rErr.message }, 500);
  }

  // Telegram orqali menejerga xabar
  const chatId = client.managers?.telegram_chat_id;
  let tg = { sent: false };
  if (chatId) {
    const text = fmtCallRequest({
      client,
      reason,
      priority,
      id: cr.id.slice(0, 8)
    });
    const kb = tgInlineKeyboard([[
      { text: '☎ Bajardim', callback_data: `resolve:${cr.id}` },
      { text: '🔁 Keyinroq', callback_data: `snooze:${cr.id}` }
    ]]);
    const resp = await tgSend(chatId, text, kb);
    tg = { sent: resp?.ok === true, raw: resp };
  }

  return json({ ok: true, request: cr, telegram: tg }, 201);
};

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json', ...cors }
  });
}
