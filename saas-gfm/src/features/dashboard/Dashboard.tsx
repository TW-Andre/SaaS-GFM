import { useEffect, useState } from 'react';
import { dashboardService, type DashboardMetrics } from './dashboardService';
import { Car, Wrench, DollarSign, Activity, Loader2 } from 'lucide-react';

export function Dashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMetrics() {
      try {
        const data = await dashboardService.getMetrics();
        setMetrics(data);
      } catch (error) {
        console.error("Erro ao carregar dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    loadMetrics();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString + 'T00:00:00');
    return new Intl.DateTimeFormat('pt-BR').format(date);
  };

  if (loading || !metrics) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Cards de Indicadores (KPIs) */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        
        {/* Card 1: Veículos Totais */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Frota Total</p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800">{metrics.totalVehicles}</h3>
            </div>
            <div className="rounded-full bg-blue-100 p-3 text-blue-600">
              <Car size={24} />
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            <span className="font-medium text-green-600">{metrics.activeVehicles} ativos</span> na operação
          </p>
        </div>

        {/* Card 2: Em Manutenção */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Em Manutenção</p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800">{metrics.maintenanceVehicles}</h3>
            </div>
            <div className="rounded-full bg-orange-100 p-3 text-orange-600">
              <Wrench size={24} />
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            Veículos indisponíveis no momento
          </p>
        </div>

        {/* Card 3: Custos do Mês */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Custos (Mês Atual)</p>
              <h3 className="mt-2 text-3xl font-bold text-slate-800">{formatCurrency(metrics.currentMonthCost)}</h3>
            </div>
            <div className="rounded-full bg-red-100 p-3 text-red-600">
              <DollarSign size={24} />
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            Gasto acumulado em serviços
          </p>
        </div>

      </div>

      {/* Seção de Atividades Recentes */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-4">
          <Activity size={20} className="text-slate-500" />
          <h3 className="font-semibold text-slate-800">Manutenções Recentes</h3>
        </div>
        
        <div className="p-0">
          {metrics.recentLogs.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">Nenhum registro encontrado.</p>
          ) : (
            <div className="divide-y divide-slate-200">
              {metrics.recentLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between px-6 py-4 transition-colors hover:bg-slate-50">
                  <div>
                    <p className="font-medium text-slate-900">{log.service_type}</p>
                    <p className="text-sm text-slate-500">
                      {log.vehicles.plate} - {log.vehicles.model} • {formatDate(log.service_date)}
                    </p>
                  </div>
                  <div className="font-semibold text-slate-800">
                    {formatCurrency(log.cost)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}