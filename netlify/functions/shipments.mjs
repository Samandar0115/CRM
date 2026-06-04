// GET /api/shipments?client_id=<uuid>
// Mijozning yuk jo'natmalari ro'yxati

import { supabase } from './_supabase.mjs';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type'
};

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'GET') return json({ error: 'method_not_allowed' }, 405);

  const url = new URL(req.url);
  const clientId = url.searchParams.get('client_id');
  if (!clientId) return json({ error: 'client_id majburiy' }, 400);

  const { data, error } = await supabase
    .from('shipments')
    .select('id, external_id, route, driver, truck, weight_kg, status, eta, progress, created_at')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) return json({ error: 'db_error', detail: error.message }, 500);
  return json({ shipments: data });
};

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json', ...cors }
  });
}
