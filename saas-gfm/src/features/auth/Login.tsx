import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../config/supabase';
import { Car, Loader2 } from 'lucide-react';
import { getFriendlyErrorMessage } from '../../utils/errorHandler';
import toast from 'react-hot-toast';
import { LoginNotepad } from './LoginNotepad';

export function Login() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estados do formulário
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [role, setRole] = useState<'admin' | 'driver'>('driver');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
      
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              company_id: companyId,
              role: role
            }
          }
        });
        if (signUpError) throw signUpError;
        // toast.success('Cadastro realizado! Verifique seu e-mail ou faça login (se o auto-confirm estiver ativo no Supabase).');
        toast.success('Cadastro realizado! Faça login (auto-confirm está ativo no Supabase).');
        setIsSignUp(false);
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        navigate('/');
      }
    } catch (err: any) {
      setError(getFriendlyErrorMessage(err));
      toast.error(err.message || 'Ocorreu um erro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-50 p-4">

      {isSignUp && <LoginNotepad />}

      <div className="w-full max-w-md rounded-xl bg-white p-7 shadow-lg">
        <div className="mb-8 flex flex-col items-center justify-center gap-0 text-slate-900">
          <div className="rounded-full bg-blue-600 p-3 text-white">
            <Car size={32} />
          </div>
          <h1 className="text-1xl font-bold tracking-tight">GFM SAAS</h1>
          <p className="text-sm text-slate-500">
            {isSignUp ? 'Crie sua conta corporativa' : 'Acesse o painel de gestão'}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {isSignUp && (
            <>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">ID da Empresa (UUID)</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 11111111-1111-1111-1111-111111111111"
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Tipo de Conta</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'admin' | 'driver')}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="driver">Motorista</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Senha</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-md bg-blue-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-70"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : isSignUp ? 'Cadastrar' : 'Entrar'}
          </button>
        </form>

        <div className="mt-2 text-center text-sm text-slate-500">
          {isSignUp ? 'Já tem uma conta?' : 'Sua empresa não está cadastrada?'}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
            className="ml-1 font-semibold text-blue-600 hover:underline"
          >
            {isSignUp ? 'Faça login' : 'Crie uma conta'}
          </button>
        </div>
      </div>
    </div>
  );
}