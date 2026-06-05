import { supabase } from '../../config/supabase';

export interface DashboardMetrics {
  totalVehicles: number;
  maintenanceVehicles: number;
  activeVehicles: number;
  currentMonthCost: number;
  recentLogs: any[];
}

export const dashboardService = {
  async getMetrics(): Promise<DashboardMetrics> {
    // 1. Busca os status dos veículos
    const { data: vehicles, error: vError } = await supabase
      .from('vehicles')
      .select('status');
    
    if (vError) throw vError;

    // 2. Busca os custos de manutenção do mês atual
    const date = new Date();
    const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1).toISOString();
    
    const { data: monthLogs, error: lError } = await supabase
      .from('maintenance_logs')
      .select('cost')
      .gte('service_date', startOfMonth);
      
    if (lError) throw lError;

    // 3. Busca as 5 últimas manutenções realizadas
    const { data: recentLogs, error: rError } = await supabase
      .from('maintenance_logs')
      .select('id, service_date, service_type, cost, vehicles(plate, model)')
      .order('service_date', { ascending: false })
      .limit(5);

    if (rError) throw rError;

    // Cálculos
    const totalVehicles = vehicles.length;
    const maintenanceVehicles = vehicles.filter(v => v.status === 'maintenance').length;
    const activeVehicles = vehicles.filter(v => v.status === 'active').length;
    const currentMonthCost = monthLogs.reduce((acc, log) => acc + Number(log.cost), 0);

    return {
      totalVehicles,
      maintenanceVehicles,
      activeVehicles,
      currentMonthCost,
      recentLogs
    };
  }
};