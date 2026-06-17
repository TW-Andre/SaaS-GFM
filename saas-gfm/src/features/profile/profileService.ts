import { supabase } from '../../config/supabase';

export const profileService = {
  // Atualiza credenciais sensíveis (Email e Senha)
  async updateCredentials(email?: string, password?: string) {
    const updates: any = {};
    if (email) updates.email = email;
    if (password) updates.password = password;

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase.auth.updateUser(updates);
      if (error) throw error;
    }
  },

  // Atualiza dados públicos (Nome)
  async updateProfileData(userId: string, fullName: string) {
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, updated_at: new Date().toISOString() })
      .eq('id', userId);

    if (error) throw error;
  }
};