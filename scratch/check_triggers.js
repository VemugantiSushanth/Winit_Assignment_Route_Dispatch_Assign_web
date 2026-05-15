import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function checkTriggers() {
  const { data, error } = await supabase.rpc('get_triggers'); // This probably won't exist
  if (error) {
    console.log('Error fetching triggers via RPC:', error.message);
    // Try raw query if it's allowed (usually not for anon key)
  } else {
    console.log('Triggers:', data);
  }
}

checkTriggers();
