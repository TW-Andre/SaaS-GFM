import { useEffect, useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { maintenanceService, type MaintenanceLog } from './maintenanceService';
import { Plus, Search, Loader2, Edit2, Trash2 } from 'lucide-react';
import { MaintenanceFormModal } from './MaintenanceFormModal';
import { ConfirmModal } from '../../components/ConfirmModal';
import { Pagination } from '../../components/Pagination';
import { toast } from 'react-hot-toast/headless';

export function Maintenance() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [logToEdit, setLogToEdit] = useState<MaintenanceLog | null>(null);

  const [logToDelete, setLogToDelete] = useState<MaintenanceLog | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    fetchLogs();
  }, [currentPage, activeSearch, startDate, endDate]);

  const fetchLogs = async () => {
    try {
      const data = await maintenanceService.getLogs(currentPage, itemsPerPage, activeSearch, startDate, endDate);
      setLogs(data.data);
      setTotalItems(data.total);
    } catch (error) {
      toast.error("Erro ao buscar manutenções.");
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
    if (!logToDelete) return;
    setIsDeleting(true);
    try {
      await maintenanceService.deleteLog(logToDelete.id);
      await fetchLogs();
      setLogToDelete(null);
      toast.success("Registro de manutenção excluído com sucesso!");
    } catch (error) {
      toast.error("Não foi possível excluir o registro.");
    } finally {
      setIsDeleting(false);
    }
  };

  const openNewLogModal = () => {
    setLogToEdit(null);
    setIsModalOpen(true);
  };

  const openEditModal = (log: MaintenanceLog) => {
    setLogToEdit(log);
    setIsModalOpen(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString + 'T00:00:00'); 
    return new Intl.DateTimeFormat('pt-BR').format(date);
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
      <form onSubmit={handleSearchSubmit} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between w-full mb-4">
          
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center w-full md:w-auto">
          
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por serviço ou placa..."
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto sm:items-center">
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider w-6 sm:w-auto">De:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full sm:w-36 rounded-md border border-slate-300 py-2 px-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-slate-600"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider w-6 sm:w-auto">Até:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={!startDate}
                className="w-full sm:w-36 rounded-md border border-slate-300 py-2 px-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-slate-600 disabled:bg-slate-100 disabled:cursor-not-allowed"
              />
            </div>

          </div>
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
              onClick={openNewLogModal}
              className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <Plus size={18} />
              Nova Manutenção
            </button>
          )}
        </div>
      </form>

      <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">

          <table className="w-full min-w-[800px] text-left text-sm text-slate-600">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-900">
              <tr>
                <th className="px-6 py-4 font-semibold">Data</th>
                <th className="px-6 py-4 font-semibold">Veículo</th>
                <th className="px-6 py-4 font-semibold">Serviço</th>
                <th className="px-6 py-4 font-semibold">Custo</th>
                {isAdmin && <th className="px-6 py-4 font-semibold text-right">Ações</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Nenhum registro de manutenção encontrado.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-6 py-4">{formatDate(log.service_date)}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {log.vehicles?.plate} <span className="text-xs font-normal text-slate-500">({log.vehicles?.model})</span>
                    </td>
                    <td className="px-6 py-4">{log.service_type}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{formatCurrency(log.cost)}</td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button 
                            onClick={() => openEditModal(log)}
                            className="text-slate-400 hover:text-blue-600 transition-colors"
                            title="Editar"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            onClick={() => setLogToDelete(log)}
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
        onPageChange={setCurrentPage}
        itemsPerPage={itemsPerPage}
      />

      <MaintenanceFormModal 
        isOpen={isModalOpen}
        logToEdit={logToEdit}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchLogs}
      />

      <ConfirmModal
        isOpen={!!logToDelete}
        title="Excluir Registro de Manutenção"
        message={`Tem certeza que deseja excluir o registro "${logToDelete?.service_type}" do veículo ${logToDelete?.vehicles?.plate}? Esta ação não poderá ser desfeita.`}
        loading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setLogToDelete(null)}
      />
    </div>
  );
}