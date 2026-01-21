import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Threat {
  id: string;
  ip_or_domain: string;
  threat_type: string;
  risk_level: string;
  description: string;
  detected_at: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}
