import { supabase } from '../../config/supabase';

export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  manufacture_year: number;
  status: 'active' | 'maintenance' | 'inactive';
}

export type CreateVehicleDTO = Omit<Vehicle, 'id'> & { company_id: string };

export const vehiclesService = {
  async getVehicles(page: number = 1, limit: number = 10, search: string = '', status: string = '') {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('vehicles')
      .select('*', { count: 'exact' })

    if (search) {
      query = query.or(`plate.ilike.%${search}%,model.ilike.%${search}%`);
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to);

    if (error) throw error;
    
    return { 
      data: data as Vehicle[], 
      total: count || 0 
    };
  },
  async createVehicle(data: CreateVehicleDTO) {
    const { error } = await supabase
      .from('vehicles')
      .insert([data]);

    if (error) throw error;
  },
  async updateVehicle(id: string, data: Partial<CreateVehicleDTO>) {
    const { error } = await supabase
      .from('vehicles')
      .update(data)
      .eq('id', id);

    if (error) throw error;
  },

  async deleteVehicle(id: string) {
    const { error } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};