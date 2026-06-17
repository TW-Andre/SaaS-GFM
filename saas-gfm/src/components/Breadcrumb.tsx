import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const routeNames: Record<string, string> = {
  '': 'Dashboard',
  'veiculos': 'Veículos',
  'manutencoes': 'Manutenções',
  'perfil': 'Meu Perfil',
};

export function Breadcrumb() {
  const location = useLocation();
  
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <nav className="mb-6 flex items-center text-sm text-slate-500">
      <Link 
        to="/" 
        className={`flex items-center transition-colors hover:text-blue-600 ${
          pathnames.length === 0 ? 'font-semibold text-slate-800 pointer-events-none' : ''
        }`}
      >
        <Home size={16} className="mr-1.5 shrink-0" />
        <span>{routeNames['']}</span>
      </Link>
    
      {pathnames.map((value, index) => {
        const isLast = index === pathnames.length - 1;
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        
        const label = routeNames[value] || value;

        return (
          <div key={to} className="flex items-center">
            <ChevronRight size={16} className="mx-2 shrink-0 text-slate-400" />
            {isLast ? (
              <span className="font-semibold text-slate-800">{label}</span>
            ) : (
              <Link to={to} className="transition-colors hover:text-blue-600">
                {label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}