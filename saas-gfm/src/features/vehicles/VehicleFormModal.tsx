import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { vehiclesService, type CreateVehicleDTO, type Vehicle } from './vehiclesService';
import { useAuth } from '../auth/AuthContext';
import { getFriendlyErrorMessage } from '../../utils/errorHandler';
import toast from 'react-hot-toast';

interface Props {
  isOpen: boolean;
  vehicleToEdit?: Vehicle | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function VehicleFormModal({ isOpen, vehicleToEdit, onClose, onSuccess }: Props) {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    plate: '',
    model: '',
    manufacture_year: new Date().getFullYear(),
    status: 'active' as 'active' | 'maintenance' | 'inactive'
  });

  useEffect(() => {
    if (vehicleToEdit) {
      setFormData({
        plate: vehicleToEdit.plate,
        model: vehicleToEdit.model,
        manufacture_year: vehicleToEdit.manufacture_year,
        status: vehicleToEdit.status
      });
    } else {
      setFormData({
        plate: '',
        model: '',
        manufacture_year: new Date().getFullYear(),
        status: 'active'
      });
    }
  }, [vehicleToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!profile?.company_id) throw new Error("Empresa não vinculada.");

      const vehicleData: CreateVehicleDTO = {
        ...formData,
        company_id: profile.company_id,
        plate: formData.plate.toUpperCase()
      };

      if (vehicleToEdit) {
        await vehiclesService.updateVehicle(vehicleToEdit.id, vehicleData);
        toast.success('Veículo atualizado!');
      } else {
        await vehiclesService.createVehicle(vehicleData);
        toast.success('Veículo criado!');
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
            {vehicleToEdit ? 'Editar Veículo' : 'Novo Veículo'}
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
              <label className="mb-1 block text-sm font-medium text-slate-700">Placa</label>
              <input
                type="text"
                required
                maxLength={8}
                placeholder="ABC-1234"
                value={formData.plate}
                onChange={(e) => setFormData({ ...formData, plate: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 uppercase outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Modelo</label>
              <input
                type="text"
                required
                placeholder="Ex: HB20S TGDI"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Ano</label>
                <input
                  type="number"
                  required
                  min={1990}
                  max={new Date().getFullYear() + 1}
                  value={formData.manufacture_year}
                  onChange={(e) => setFormData({ ...formData, manufacture_year: Number(e.target.value) })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="active">Ativo</option>
                  <option value="maintenance">Em Manutenção</option>
                  <option value="inactive">Inativo</option>
                </select>
              </div>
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
              disabled={loading}
              className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-70"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              {vehicleToEdit ? 'Salvar Alterações' : 'Salvar Veículo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}