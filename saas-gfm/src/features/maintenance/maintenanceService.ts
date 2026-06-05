import { supabase } from '../../config/supabase';

export interface MaintenanceLog {
  id: string;
  company_id: string;
  vehicle_id: string;
  service_type: string;
  cost: number;
  service_date: string;
  description: string;
  vehicles?: {
    plate: string;
    model: string;
  };
}

export type CreateMaintenanceDTO = Omit<MaintenanceLog, 'id' | 'vehicles'>;

export const maintenanceService = {
  async getLogs() {
    const { data, error } = await supabase
      .from('maintenance_logs')
      .select(`
        *,
        vehicles ( plate, model )
      `)
      .order('service_date', { ascending: false });

    if (error) throw error;
    return data as MaintenanceLog[];
  },
  async createLog(data: CreateMaintenanceDTO) {
    const { error } = await supabase
      .from('maintenance_logs')
      .insert([data]);

    if (error) throw error;
  }
};