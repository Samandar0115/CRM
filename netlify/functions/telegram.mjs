// POST /api/telegram  — Telegram bot webhook
// 1) Webhook'ni o'rnatish (bir martalik):
//   curl -F "url=https://<sayt>.netlify.app/api/telegram" \
//        https://api.telegram.org/bot<TOKEN>/setWebhook
//
// 2) Mijoz @bot ga /start yuborganda — chat_id ni bazaga bog'laymiz
//    (mijoz oldindan o'z external_id sini berishi kerak yoki tg orqali register qiladi).
// 3) Menejer "Bajardim" tugmasini bosganda — call_request status: resolved.

import { supabase } from './_supabase.mjs';
import { tgSend } from './_telegram.mjs';

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('method_not_allowed', { status: 405 });
  }

  let upd;
  try { upd = await req.json(); } catch { return new Response('bad_json', { status: 400 }); }

  // Audit log
  try {
    await supabase.from('bot_messages').insert({
      direction: 'in',
      chat_id: upd?.message?.chat?.id || upd?.callback_query?.message?.chat?.id || null,
      payload: upd
    });
  } catch {}

  // 1) Callback (menejer tugmani bosdi)
  if (upd.callback_query) {
    const cb = upd.callback_query;
    const data = cb.data || '';
    const [action, id] = data.split(':');

    if (action === 'resolve' && id) {
      await supabase
        .from('call_requests')
        .update({ status: 'resolved', resolved_at: new Date().toISOString() })
        .eq('id', id);
      await tgSend(cb.message.chat.id, `✓ So'rov <code>${id.slice(0, 8)}</code> hal qilindi`);
    } else if (action === 'snooze' && id) {
      await tgSend(cb.message.chat.id, `🔁 So'rov <code>${id.slice(0, 8)}</code> 15 daq keyinroq`);
    }

    // callback ga javob (tugmani "yopish")
    if (process.env.TELEGRAM_BOT_TOKEN) {
      await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/answerCallbackQuery`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ callback_query_id: cb.id })
      });
    }
    return new Response('ok');
  }

  // 2) Oddiy xabar
  const msg = upd.message;
  if (!msg) return new Response('ok');

  const chatId = msg.chat.id;
  const text = (msg.text || '').trim();

  if (text.startsWith('/start')) {
    // /start <external_id>  yoki shunchaki /start
    const parts = text.split(/\s+/);
    const ext = parts[1];

    if (ext) {
      // mijozni topib chat_id biriktiramiz
      const { data: c } = await supabase
        .from('b2b_clients')
        .select('id, name, company')
        .eq('external_id', ext)
        .single();
      if (c) {
        await supabase
          .from('b2b_clients')
          .update({ telegram_chat_id: chatId })
          .eq('id', c.id);
        await tgSend(chatId,
          `Salom, <b>${c.name}</b>! 👋\n\n` +
          `${c.company || ''} hisobingiz bot bilan bog'landi.\n` +
          `Endi siz quyidagilarni qila olasiz:\n` +
          `• /yuklar — joriy yuklaringizni ko'rish\n` +
          `• /menejer — menejeringizdan qo'ng'iroq so'rash\n` +
          `• /yordam — qo'shimcha buyruqlar`
        );
        return new Response('ok');
      }
      await tgSend(chatId, `Mijoz topilmadi: <code>${ext}</code>`);
      return new Response('ok');
    }

    await tgSend(chatId,
      `Salom! Bu — LogiFlow CRM boti.\n\n` +
      `Mijoz sifatida ulanish uchun:\n` +
      `<code>/start B2B-001</code>\n` +
      `(o'z ID raqamingiz bilan)`
    );
    return new Response('ok');
  }

  if (text === '/yordam' || text === '/help') {
    await tgSend(chatId,
      `<b>Buyruqlar:</b>\n` +
      `• /yuklar — joriy yuklar ro'yxati\n` +
      `• /menejer — menejerdan qo'ng'iroq so'rash\n` +
      `• /tarix — so'nggi 5 ta so'rov`
    );
    return new Response('ok');
  }

  // Mijozni topish (chat_id bo'yicha)
  const { data: client } = await supabase
    .from('b2b_clients')
    .select('id, name, company, manager_id, managers ( name, telegram_chat_id )')
    .eq('telegram_chat_id', chatId)
    .single();

  if (!client) {
    await tgSend(chatId, `Avval ro'yxatdan o'ting: <code>/start B2B-001</code>`);
    return new Response('ok');
  }

  if (text === '/yuklar') {
    const { data: ships } = await supabase
      .from('shipments')
      .select('external_id, route, status, eta, progress')
      .eq('client_id', client.id)
      .order('created_at', { ascending: false })
      .limit(5);
    const lines = (ships || []).map(s =>
      `• <b>${s.external_id || s.id}</b> — ${s.route || ''} · ${s.status} (${s.progress || 0}%) · ETA: ${s.eta || '—'}`
    );
    await tgSend(chatId, lines.length ? lines.join('\n') : 'Faol yuklar topilmadi.');
    return new Response('ok');
  }

  if (text === '/menejer') {
    const { data: cr } = await supabase
      .from('call_requests')
      .insert({
        client_id: client.id,
        manager_id: client.manager_id,
        reason: 'Telegram orqali qo\'ng\'iroq so\'raldi',
        priority: 'high',
        channel: 'telegram'
      })
      .select()
      .single();
    await tgSend(chatId,
      `✅ So'rovingiz qabul qilindi.\n` +
      `Menejer <b>${client.managers?.name || '—'}</b> tez orada bog'lanadi.`
    );
    const mgrChat = client.managers?.telegram_chat_id;
    if (mgrChat) {
      await tgSend(mgrChat,
        `📞 <b>${client.name}</b> (${client.company || ''}) Telegram orqali qo'ng'iroq so'radi.\n` +
        `So'rov: <code>${cr.id.slice(0, 8)}</code>`
      );
    }
    return new Response('ok');
  }

  await tgSend(chatId, `Tushunmadim. /yordam ni yuboring.`);
  return new Response('ok');
};
