import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Truck, Wrench, LogOut } from 'lucide-react';
import { supabase } from '../config/supabase';
import { useAuth } from '../features/auth/AuthContext';

export function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useAuth();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Veículos', path: '/vehicles', icon: Truck },
    { name: 'Manutenções', path: '/maintenance', icon: Wrench },
  ];

  return (
    <div className="flex h-screen w-full bg-gray-100 font-sans">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col bg-slate-900 text-white">
        <div className="flex h-25 items-center px-6">
          <h1 className="text-6xl font-bold tracking-wider">SaaS GFM</h1>
        </div>
        
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={20} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-700 p-4">
          <div className="mb-4 truncate text-sm">
            <p className="font-semibold">{profile?.full_name || 'Usuário'}</p>
            <p className="text-xs text-slate-400">{profile?.companies?.name || 'Empresa não vinculada'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-slate-800 hover:text-red-300"
          >
            <LogOut size={20} />
            Sair
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="flex h-16 items-center justify-between bg-white px-8 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-800">
            {navItems.find((i) => i.path === location.pathname)?.name || 'Painel'}
          </h2>
        </header>
        
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}