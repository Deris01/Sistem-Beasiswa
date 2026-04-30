import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gbowjhylclamatkezodf.supabase.co';
const supabaseKey = 'sb_publishable_5NMFDYot5I0x2rmD_jC-dQ_uDEgnvWc';

export const supabase = createClient(supabaseUrl, supabaseKey);