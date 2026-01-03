
import React, { useState } from 'react';
import { MaintenanceTask } from '@/types';
import { useMaintenance } from '@/hooks/useMaintenance';
import { useBranches } from '@/hooks/useBranches';
import { Plus, X, Save, Calendar, Wrench, DollarSign, Edit, Trash2, Loader2, MapPin } from 'lucide-react';

interface MaintenanceManagerProps {
  branchId: string | null;
  showAll: boolean;
}

export const MaintenanceManager: React.FC<MaintenanceManagerProps> = ({ branchId, showAll }) => {
  const { maintenance, loading: hookLoading, createTask, updateTask, deleteTask } = useMaintenance(branchId, showAll);
  const { branches } = useBranches();
  
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [newTask, setNewTask] = useState<Partial<MaintenanceTask>>({
    description: '',
    asset_id: '',
    scheduled_date: '',
    cost: 0,
    status: 'Pendente',
    priority: 'Média',
    branch_id: (!showAll && branchId) ? branchId : ''
  });

  const handleEdit = (task: MaintenanceTask) => {
    setNewTask(task);
    setIsEditing(true);
    setIsAdding(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Deseja cancelar e remover esta manutenção?')) {
      setActionLoading(true);
      try {
        await deleteTask(id);
      } catch (e) {
        alert("Erro ao remover manutenção");
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleSave = async () => {
    if (!newTask.description || !newTask.scheduled_date) {
      alert("Descrição e Data são obrigatórios");
      return;
    }

    const taskToSave: Partial<MaintenanceTask> = {
      description: newTask.description,
      asset_id: newTask.asset_id || undefined, 
      scheduled_date: newTask.scheduled_date,
      cost: Number(newTask.cost) || 0,
      status: (newTask.status as any) || 'Pendente',
      priority: (newTask.priority as any) || 'Média',
      branch_id: newTask.branch_id || (branchId && !showAll ? branchId : undefined)
    };
    
    setActionLoading(true);
    try {
      if (isEditing && newTask.id) {
        await updateTask(newTask.id, taskToSave);
      } else {
        await createTask(taskToSave);
      }
      setIsAdding(false);
      setIsEditing(false);
      setNewTask({ description: '', asset_id: '', scheduled_date: '', cost: 0, status: 'Pendente', priority: 'Média', branch_id: (!showAll && branchId) ? branchId : '' });
    } catch(e) {
      console.error(e);
      alert("Erro ao salvar.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setIsEditing(false);
    setNewTask({ description: '', asset_id: '', scheduled_date: '', cost: 0, status: 'Pendente', priority: 'Média', branch_id: (!showAll && branchId) ? branchId : '' });
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Plano de Manutenção</h2>
        {!isAdding && (
          <button 
            onClick={() => { setIsAdding(true); setIsEditing(false); setNewTask({ description: '', asset_id: '', scheduled_date: '', cost: 0, status: 'Pendente', priority: 'Média', branch_id: (!showAll && branchId) ? branchId : '' }); }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <Plus size={18} />
            Agendar Manutenção
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-indigo-100 relative">
          {actionLoading && (
             <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center rounded-xl">
               <Loader2 className="animate-spin text-indigo-600 h-8 w-8" />
             </div>
          )}
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg text-slate-800">
              {isEditing ? 'Editar Manutenção' : 'Nova Manutenção'}
            </h3>
            <button onClick={handleCancel} className="text-slate-400 hover:text-slate-600">
              <X size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="col-span-1 md:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">Descrição do Serviço</label>
              <div className="relative">
                <Wrench className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  className="w-full pl-9 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Ex: Troca de filtro do Ar Condicionado"
                  value={newTask.description}
                  onChange={e => setNewTask({...newTask, description: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Sede</label>
               <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <select 
                    className="w-full pl-9 p-2 border border-slate-300 rounded-lg outline-none"
                    value={newTask.branch_id || ''}
                    onChange={e => setNewTask({...newTask, branch_id: e.target.value})}
                    disabled={!showAll && !!branchId}
                  >
                     <option value="">Selecione...</option>
                     {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
               </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">ID do Patrimônio (Opcional)</label>
              <input 
                type="text" 
                className="w-full p-2 border border-slate-300 rounded-lg outline-none"
                placeholder="Ex: ROCHA-00123"
                value={newTask.asset_id}
                onChange={e => setNewTask({...newTask, asset_id: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Data Agendada</label>
              <input 
                type="date" 
                className="w-full p-2 border border-slate-300 rounded-lg outline-none"
                value={newTask.scheduled_date}
                onChange={e => setNewTask({...newTask, scheduled_date: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Custo Estimado</label>
              <div className="relative">
                 <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                 <input 
                  type="number" 
                  className="w-full pl-9 p-2 border border-slate-300 rounded-lg outline-none"
                  placeholder="0.00"
                  value={newTask.cost}
                  onChange={e => setNewTask({...newTask, cost: Number(e.target.value)})}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Status</label>
              <select 
                className="w-full p-2 border border-slate-300 rounded-lg outline-none"
                value={newTask.status}
                onChange={e => setNewTask({...newTask, status: e.target.value as any})}
              >
                <option value="Pendente">Pendente</option>
                <option value="Em Andamento">Em Andamento</option>
                <option value="Concluído">Concluído</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button 
              onClick={handleCancel}
              className="px-6 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 font-medium"
            >
              Cancelar
            </button>
            <button 
              onClick={handleSave}
              className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 font-medium flex items-center gap-2 shadow-sm"
            >
              <Save size={18} /> {isEditing ? 'Atualizar' : 'Salvar Agendamento'}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative min-h-[200px]">
        {hookLoading && !isAdding && (
             <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center">
               <Loader2 className="animate-spin text-indigo-600 h-8 w-8" />
             </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-medium">
              <tr>
                <th className="px-6 py-3">Tarefa</th>
                <th className="px-6 py-3">Sede</th>
                <th className="px-6 py-3">Patrimônio</th>
                <th className="px-6 py-3">Data</th>
                <th className="px-6 py-3">Custo Est.</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {maintenance.map(m => (
                <tr key={m.id}>
                  <td className="px-6 py-4 font-medium text-slate-900">{m.description}</td>
                  <td className="px-6 py-4">
                     <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs font-bold">{branches.find(b => b.id === m.branch_id)?.code || '---'}</span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">{m.asset_id}</td>
                  <td className="px-6 py-4">{new Date(m.scheduled_date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">R$ {m.cost}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium 
                      ${m.status === 'Pendente' ? 'bg-amber-100 text-amber-800' : 
                        m.status === 'Concluído' ? 'bg-emerald-100 text-emerald-800' :
                        'bg-blue-100 text-blue-800'}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleEdit(m)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="Editar"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(m.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Excluir"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {maintenance.length === 0 && !hookLoading && (
          <div className="p-8 text-center text-slate-400">Nenhuma manutenção agendada.</div>
        )}
      </div>
    </div>
  );
};
