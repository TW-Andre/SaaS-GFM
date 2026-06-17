import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { vehiclesService, type Vehicle } from './vehiclesService';
import { Plus, Search, Loader2, Edit2, Trash2 } from 'lucide-react';
import { VehicleFormModal } from './VehicleFormModal';
import { ConfirmModal } from '../../components/ConfirmModal';
import { Pagination } from '../../components/Pagination';
import toast from 'react-hot-toast';

export function Vehicles() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [vehicleToEdit, setVehicleToEdit] = useState<Vehicle | null>(null);

  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchVehicles();
  }, [currentPage, activeSearch, statusFilter]);
  
  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const { data, total } = await vehiclesService.getVehicles(currentPage, itemsPerPage, activeSearch, statusFilter);
      setVehicles(data);
      setTotalItems(total);
    } catch (error) {
      console.error("Erro ao buscar veículos:", error);
      toast.error('Erro ao carregar a lista de veículos.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchInput);
    setCurrentPage(1);
  };

  const handleDelete = async () => {
    if (!vehicleToDelete) return;
    setIsDeleting(true);
    try {
      await vehiclesService.deleteVehicle(vehicleToDelete.id);
      await fetchVehicles();
      setVehicleToDelete(null);
      toast.success("Veículo excluído com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir:", error);
      toast.error("Não foi possível excluir. Verifique se há manutenções vinculadas a este veículo.");
    } finally {
      setIsDeleting(false);
    }
  };

  const openNewVehicleModal = () => {
    setVehicleToEdit(null);
    setIsModalOpen(true);
  };
  
  const openEditModal = (vehicle: Vehicle) => {
    setVehicleToEdit(vehicle);
    setIsModalOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: 'bg-green-100 text-green-800',
      maintenance: 'bg-yellow-100 text-yellow-800',
      inactive: 'bg-red-100 text-red-800'
    };
    const labels: Record<string, string> = {
      active: 'Ativo',
      maintenance: 'Em Manutenção',
      inactive: 'Inativo'
    };
    return (
      <span className={`rounded-full px-3 py-1 text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={handleSearchSubmit} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between w-full">
  
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center w-full md:w-auto">
          
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar por placa ou modelo..."
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-44 rounded-md border border-slate-300 py-2 px-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
          >
            <option value="">Todos os Status</option>
            <option value="active">Ativos</option>
            <option value="maintenance">Em Manutenção</option>
            <option value="inactive">Inativos</option>
          </select>
        </div>

        <div className="flex items-center gap-2 justify-start w-full md:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <button
              type="submit"
              className="rounded-md border border-slate-300 bg-white pl-9 pr-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
            >
              Buscar
            </button>
          </div>

          {isAdmin && (
            <button 
              type="button"
              onClick={openNewVehicleModal}
              className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <Plus size={18} />
              Novo Veículo
            </button>
          )}
        </div>

      </form>

      <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-900 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold">Placa</th>
                <th className="px-6 py-4 font-semibold">Modelo</th>
                <th className="px-6 py-4 font-semibold">Ano</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                {isAdmin && <th className="px-6 py-4 font-semibold text-right">Ações</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {vehicles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Nenhum veículo encontrado para a sua empresa.
                  </td>
                </tr>
              ) : (
                vehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{vehicle.plate}</td>
                    <td className="px-6 py-4">{vehicle.model}</td>
                    <td className="px-6 py-4">{vehicle.manufacture_year}</td>
                    <td className="text-nowrap px-6 py-4">{getStatusBadge(vehicle.status)}</td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button 
                            onClick={() => openEditModal(vehicle)}
                            className="text-slate-400 hover:text-blue-600 transition-colors"
                            title="Editar"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            onClick={() => setVehicleToDelete(vehicle)}
                            className="text-slate-400 hover:text-red-600 transition-colors"
                            title="Excluir"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        currentPage={currentPage}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
      />

      <VehicleFormModal 
        isOpen={isModalOpen} 
        vehicleToEdit={vehicleToEdit}
        onClose={() => setIsModalOpen(false)} 
        onSuccess={() => {
          setCurrentPage(1);
          fetchVehicles()} 
        }
      />

      <ConfirmModal
        isOpen={!!vehicleToDelete}
        title="Excluir Veículo"
        message={`Tem certeza que deseja excluir o veículo ${vehicleToDelete?.plate}? Esta ação não poderá ser desfeita.`}
        loading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setVehicleToDelete(null)}
      />
    </div>
  );
}