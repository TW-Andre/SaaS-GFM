import { useState, useEffect } from 'react';
import { User, Lock, Mail, Loader2, Save } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { profileService } from './profileService';
import { getFriendlyErrorMessage } from '../../utils/errorHandler';
import toast from 'react-hot-toast';

export function Profile() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: ''
  });

  // Preenche os dados iniciais
  useEffect(() => {
    if (user && profile) {
      setFormData(prev => ({
        ...prev,
        fullName: profile.full_name || '',
        email: user.email || ''
      }));
    }
  }, [user, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!user?.id) throw new Error("Usuário não autenticado.");

      // 1. Atualiza o nome na tabela profiles (se mudou)
      if (formData.fullName !== profile?.full_name) {
        await profileService.updateProfileData(user.id, formData.fullName);
      }

      // 2. Atualiza email ou senha no Auth (se mudaram)
      const isEmailChanged = formData.email !== user.email;
      const isPasswordFilled = formData.password.length > 0;

      if (isEmailChanged || isPasswordFilled) {
        await profileService.updateCredentials(
          isEmailChanged ? formData.email : undefined,
          isPasswordFilled ? formData.password : undefined
        );
      }

      toast.success('Perfil atualizado com sucesso!');
      
      // Limpa o campo de senha após salvar
      setFormData(prev => ({ ...prev, password: '' }));
      
      // Um pequeno delay e reload para atualizar o AuthContext globalmente
      setTimeout(() => window.location.reload(), 1500);

    } catch (err: any) {
      toast.error(getFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-full">
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-800">Meu Perfil</h2>
          <p className="text-sm text-slate-500">Atualize suas informações pessoais e credenciais de acesso.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Nome Completo */}
          <div>
            <label className="mb-1 flex items-center gap-2 text-sm font-medium text-slate-700">
              <User size={16} className="text-slate-400" />
              Nome Completo
            </label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* E-mail */}
          <div>
            <label className="mb-1 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Mail size={16} className="text-slate-400" />
              E-mail de Acesso
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            <p className="pt-2 text-start text-xs text-slate-500">
              Seu e-mail é utilizado para fazer login no sistema.
            </p>
          </div>

          {/* Senha */}
          <div>
            <label className="mb-1 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Lock size={16} className="text-slate-400" />
              Nova Senha
            </label>
            <input
              type="password"
              placeholder="Deixe em branco para manter a atual"
              minLength={6}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-70"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}