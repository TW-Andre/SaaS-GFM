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
  async getVehicles() {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Vehicle[];
  },
  async createVehicle(data: CreateVehicleDTO) {
    const { error } = await supabase
      .from('vehicles')
      .insert([data]);

    if (error) throw error;
  }
};