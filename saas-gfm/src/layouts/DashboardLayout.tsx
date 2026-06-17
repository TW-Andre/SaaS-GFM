import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Car, Wrench, LayoutDashboard, User as UserIcon, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { supabase } from '../config/supabase';
import { Breadcrumb } from '../components/Breadcrumb';

export function DashboardLayout() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isPinned, setIsPinned] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isExpanded = isPinned || isHovered;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/veiculos', label: 'Veículos', icon: Car },
    { path: '/manutencoes', label: 'Manutenções', icon: Wrench },
  ];

  return (
    <div className="relative flex h-screen w-full bg-slate-50 overflow-hidden">
    
      <div className="fixed top-0 left-0 z-40 flex h-16 w-full items-center justify-between bg-slate-900 px-4 text-white shadow-md md:hidden">
        <h1 className="text-lg font-bold tracking-wider">GFM SAAS</h1>
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="rounded-md p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <Menu size={24} />
        </button>
      </div>

      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`flex flex-col bg-slate-900 text-white transition-all duration-300 ease-in-out
          fixed inset-0 z-50 w-full ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          md:absolute md:h-full md:translate-x-0 md:z-30 
          ${isExpanded ? 'md:w-64 md:shadow-2xl' : 'md:w-20'}
        `}
      >
        <div className={`flex shrink-0 items-center justify-between px-6 border-b border-slate-800 transition-all duration-300 ${!isExpanded ? 'md:justify-center h-16' : 'h-26'}`}>
          
          <h1 
            className={`text-5xl font-bold tracking-wider overflow-hidden transition-all duration-300 ${
              !isExpanded ? 'md:w-0 md:opacity-0' : 'w-32'
            }`}
          >
            GFM SAAS
          </h1>

          <button 
            onClick={() => setIsPinned(!isPinned)}
            className="hidden md:block rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            title={isPinned ? "Desafixar menu" : "Fixar menu"}
          >
            {isPinned ? <X size={20} className="fill-slate-400" /> : <Menu size={20} />}
          </button>

          <button 
            onClick={closeMobileMenu}
            className="block md:hidden rounded-md p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 space-y-2 overflow-y-auto overflow-x-hidden px-3 py-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMobileMenu}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                } ${!isExpanded ? 'md:justify-center' : 'justify-start'}`}
                title={!isExpanded ? item.label : undefined}
              >
                <Icon size={20} className="shrink-0" />
                
                <span className={`whitespace-nowrap transition-all duration-300 ${!isExpanded ? 'md:hidden md:w-0 md:opacity-0' : 'w-auto opacity-100'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className={`border-t border-slate-700 transition-all duration-300 ${!isExpanded ? 'md:p-3' : 'p-4'} p-4`}>
          
          <div className={`mb-4 overflow-hidden whitespace-nowrap transition-all duration-300 ${!isExpanded ? 'md:m-0 md:h-0 md:opacity-0' : 'h-auto opacity-100'}`}>
            <p className="font-semibold">{profile?.full_name || 'Usuário'}</p>
            <p className="text-xs text-slate-400">{profile?.companies?.name || 'Empresa não vinculada'}</p>
            <p className="mt-1 inline-block rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-300">
              {profile?.role === 'admin' ? 'Administrador' : 'Motorista'}
            </p>
          </div>
          
          <div className="flex flex-col gap-2">
            <Link
              to="/perfil"
              onClick={closeMobileMenu}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white ${!isExpanded ? 'md:justify-center' : 'justify-start'}`}
              title={!isExpanded ? 'Meu Perfil' : undefined}
            >
              <UserIcon size={20} className="shrink-0" />
              <span className={`whitespace-nowrap transition-all duration-300 ${!isExpanded ? 'md:hidden md:w-0 md:opacity-0' : 'w-auto opacity-100'}`}>
                Meu Perfil
              </span>
            </Link>
            
            <button
              onClick={handleLogout}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-slate-800 hover:text-red-300 ${!isExpanded ? 'md:justify-center' : 'justify-start'}`}
              title={!isExpanded ? 'Sair' : undefined}
            >
              <LogOut size={20} className="shrink-0" />
              <span className={`whitespace-nowrap transition-all duration-300 ${!isExpanded ? 'md:hidden md:w-0 md:opacity-0' : 'w-auto opacity-100'}`}>
                Sair
              </span>
            </button>
          </div>
        </div>
      </aside>

      <main 
        className={`flex-1 overflow-y-auto bg-slate-50 p-4 md:p-8 transition-all duration-300 ease-in-out 
          mt-16 md:mt-0 /* Margem no topo apenas para o mobile (header) */
          ${isPinned ? 'md:ml-64' : 'md:ml-20'} /* Margem lateral apenas para o desktop */
        `}
      >
        <div className="mx-auto max-w-7xl">
          <Breadcrumb />
          <Outlet />
        </div>
      </main>

    </div>
  );
}