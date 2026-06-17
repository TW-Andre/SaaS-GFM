import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { maintenanceService, type CreateMaintenanceDTO, type MaintenanceLog } from './maintenanceService';
import { vehiclesService, type Vehicle } from '../vehicles/vehiclesService';
import { useAuth } from '../../features/auth/AuthContext';
import { getFriendlyErrorMessage } from '../../utils/errorHandler';
import toast from 'react-hot-toast';

interface Props {
  isOpen: boolean;
  logToEdit?: MaintenanceLog | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function MaintenanceFormModal({ isOpen, logToEdit, onClose, onSuccess }: Props) {
  const { profile } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    vehicle_id: '',
    service_type: '',
    cost: '',
    service_date: new Date().toISOString().split('T')[0],
    description: ''
  });

  useEffect(() => {
    if (isOpen) {
      loadVehicles();
    }
  }, [isOpen]);

  useEffect(() => {
    if (logToEdit) {
      setFormData({
        vehicle_id: logToEdit.vehicle_id,
        service_type: logToEdit.service_type,
        cost: logToEdit.cost.toString(),
        service_date: logToEdit.service_date,
        description: logToEdit.description || ''
      });
    } else {
      setFormData({
        vehicle_id: vehicles.length > 0 ? vehicles[0].id : '',
        service_type: '',
        cost: '',
        service_date: new Date().toISOString().split('T')[0],
        description: ''
      });
    }
  }, [logToEdit, isOpen, vehicles]);

  const loadVehicles = async () => {
    setLoadingVehicles(true);
    try {
      const data = await vehiclesService.getVehicles();
      
      setVehicles(data.data.filter(v => v.status !== 'inactive'));
      if (data.data.length > 0) {
        setFormData(prev => ({ ...prev, vehicle_id: data.data[0].id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingVehicles(false);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!profile?.company_id) throw new Error("Empresa não vinculada.");
      if (!formData.vehicle_id) throw new Error("Selecione um veículo.");

      const payload: CreateMaintenanceDTO = {
        company_id: profile.company_id,
        vehicle_id: formData.vehicle_id,
        service_type: formData.service_type,
        cost: Number(formData.cost),
        service_date: formData.service_date,
        description: formData.description
      };

      if (logToEdit) {
        await maintenanceService.updateLog(logToEdit.id, payload);
        toast.success('Manutenção atualizada!');
      } else {
        await maintenanceService.createLog(payload);
        toast.success('Manutenção registrada!');
      }
      
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(getFriendlyErrorMessage(err));
      toast.error(err.message || 'Ocorreu um erro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-slate-800">
            {logToEdit ? 'Editar Manutenção' : 'Nova Manutenção'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Veículo</label>
              <select
                required
                value={formData.vehicle_id}
                onChange={(e) => setFormData({ ...formData, vehicle_id: e.target.value })}
                disabled={loadingVehicles}
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-100"
              >
                <option value="" disabled>
                  {loadingVehicles ? 'Carregando veículos...' : 'Selecione um veículo'}
                </option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.plate} - {v.model}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Serviço Realizado</label>
              <input
                type="text"
                required
                placeholder="Ex: Neutralização de ácido da bateria"
                value={formData.service_type}
                onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Custo (R$)</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Data</label>
                <input
                  type="date"
                  required
                  value={formData.service_date}
                  onChange={(e) => setFormData({ ...formData, service_date: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Descrição (Opcional)</label>
              <textarea
                rows={3}
                placeholder="Detalhes adicionais, peças trocadas, etc."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full resize-none rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !formData.vehicle_id}
              className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-70"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {logToEdit ? 'Atualizar Registro' : 'Salvar Registro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}