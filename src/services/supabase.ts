import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://hrxabptzpryyjmjrbklh.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_E_geITsiff5UocTfh1mxuQ_LuMtpyk4';

export const supabase = createClient(supabaseUrl, supabaseKey);
