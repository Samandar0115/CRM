// Server tarafidagi Supabase mijoz — service_role kalit bilan
// (Netlify Functions ichida ishlatiladi, brauzerga chiqarmang)
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.warn('[supabase] SUPABASE_URL yoki SUPABASE_SERVICE_ROLE_KEY o\'rnatilmagan');
}

export const supabase = createClient(url || '', key || '', {
  auth: { persistSession: false }
});
