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
  async getLogs(page: number = 1, limit: number = 10, search: string = '', startDate: string = '', endDate: string = '') {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('maintenance_logs')
      .select(`
        *,
        vehicles!inner ( plate, model ) 
      `, { count: 'exact' })

    if (search) {
      query = query.or(`service_type.ilike.%${search}%,vehicles.plate.ilike.%${search}%,vehicles.model.ilike.%${search}%`);
    }

    if (startDate) {
      query = query.gte('service_date', startDate);
    }

    if (endDate) {
      query = query.lte('service_date', endDate);
    }

    const { data, error, count } = await query
    .order('service_date', { ascending: false })
    .range(from, to);

    if (error) throw error;
    
    return {
      data: data as MaintenanceLog[],
      total: count || 0
    };
  },
  async createLog(data: CreateMaintenanceDTO) {
    const { error } = await supabase
      .from('maintenance_logs')
      .insert([data]);

    if (error) throw error;
  },
  async updateLog(id: string, data: Partial<CreateMaintenanceDTO>) {
    const { error } = await supabase
      .from('maintenance_logs')
      .update(data)
      .eq('id', id);

    if (error) throw error;
  },

  async deleteLog(id: string) {
    const { error } = await supabase
      .from('maintenance_logs')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};