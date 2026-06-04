import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Chaves do Supabase não encontradas no arquivo .env');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true, // Garante que o token JWT permaneça salvo
    autoRefreshToken: true, // Atualiza o token silenciosamente antes de expirar
    detectSessionInUrl: true // Necessário para fluxos de recuperação de senha/OAuth
  }
});