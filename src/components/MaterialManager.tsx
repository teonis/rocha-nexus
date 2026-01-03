
import React, { useState } from 'react';
import { Material } from '@/types';
import { useMaterials } from '@/hooks/useMaterials';
import { useBranches } from '@/hooks/useBranches';
import { Plus, X, Save, Package, AlertTriangle, Edit, Trash2, Loader2 } from 'lucide-react';

interface MaterialManagerProps {
  branchId: string | null;
  showAll: boolean;
}

export const MaterialManager: React.FC<MaterialManagerProps> = ({ branchId, showAll }) => {
  const { materials, loading: hookLoading, saveMaterial, deleteMaterial } = useMaterials(branchId, showAll);
  const { branches } = useBranches();

  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [newMat, setNewMat] = useState<Partial<Material>>({
    name: '',
    quantity: 0,
    min_threshold: 5,
    unit: 'Un',
    category: 'Geral',
    branch_id: (!showAll && branchId) ? branchId : ''
  });

  const handleEdit = (material: Material) => {
    setNewMat(material);
    setIsEditing(true);
    setIsAdding(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja remover este material do estoque?')) {
      setActionLoading(true);
      try {
        await deleteMaterial(id);
      } catch (e) {
        alert("Erro ao remover");
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleSave = async () => {
    if (!newMat.name) {
      alert("Nome do material é obrigatório");
      return;
    }

    const materialToSave: Partial<Material> = {
      name: newMat.name,
      quantity: Number(newMat.quantity) || 0,
      min_threshold: Number(newMat.min_threshold) || 0,
      unit: newMat.unit || 'Un',
      category: newMat.category || 'Geral',
      branch_id: newMat.branch_id || (branchId && !showAll ? branchId : undefined)
    };
    
    if (isEditing && newMat.id) {
        materialToSave.id = newMat.id;
    }

    setActionLoading(true);
    try {
      await saveMaterial(materialToSave);
      setIsAdding(false);
      setIsEditing(false);
      setNewMat({ name: '', quantity: 0, min_threshold: 5, unit: 'Un', category: 'Geral', branch_id: (!showAll && branchId) ? branchId : '' });
    } catch(e) {
      alert("Erro ao salvar.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setIsEditing(false);
    setNewMat({ name: '', quantity: 0, min_threshold: 5, unit: 'Un', category: 'Geral', branch_id: (!showAll && branchId) ? branchId : '' });
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Controle de Materiais</h2>
           <p className="text-slate-500">Gestão de estoque e insumos da clínica.</p>
        </div>
        {!isAdding && (
          <button 
            onClick={() => { setIsAdding(true); setIsEditing(false); setNewMat({ name: '', quantity: 0, min_threshold: 5, unit: 'Un', category: 'Geral', branch_id: (!showAll && branchId) ? branchId : '' }); }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <Plus size={18} />
            Novo Material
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
              {isEditing ? 'Editar Material' : 'Cadastrar Material'}
            </h3>
            <button onClick={handleCancel} className="text-slate-400 hover:text-slate-600">
              <X size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="col-span-1 md:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">Nome do Material</label>
              <input 
                type="text" 
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Ex: Luvas de Látex (Cx)"
                value={newMat.name}
                onChange={e => setNewMat({...newMat, name: e.target.value})}
              />
            </div>

            <div>
               <label className="block text-xs font-medium text-slate-500 mb-1">Sede</label>
               <select 
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none"
                  value={newMat.branch_id || ''}
                  onChange={e => setNewMat({...newMat, branch_id: e.target.value})}
                  disabled={!showAll && !!branchId}
                >
                    <option value="">Selecione...</option>
                    {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Categoria</label>
               <input 
                type="text" 
                className="w-full p-2 border border-slate-300 rounded-lg outline-none"
                placeholder="Ex: Descartáveis"
                value={newMat.category}
                onChange={e => setNewMat({...newMat, category: e.target.value})}
              />
            </div>

            <div>
               <label className="block text-xs font-medium text-slate-500 mb-1">Unidade</label>
               <select 
                className="w-full p-2 border border-slate-300 rounded-lg outline-none"
                value={newMat.unit}
                onChange={e => setNewMat({...newMat, unit: e.target.value})}
               >
                 <option value="Un">Unidade</option>
                 <option value="Cx">Caixa</option>
                 <option value="Pct">Pacote</option>
                 <option value="L">Litro</option>
                 <option value="kg">Quilo</option>
               </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Quantidade Atual</label>
              <input 
                type="number" 
                className="w-full p-2 border border-slate-300 rounded-lg outline-none"
                value={newMat.quantity}
                onChange={e => setNewMat({...newMat, quantity: Number(e.target.value)})}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Alerta Mínimo</label>
              <input 
                type="number" 
                className="w-full p-2 border border-slate-300 rounded-lg outline-none"
                value={newMat.min_threshold}
                onChange={e => setNewMat({...newMat, min_threshold: Number(e.target.value)})}
              />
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
              <Save size={18} /> {isEditing ? 'Atualizar Estoque' : 'Cadastrar'}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 relative min-h-[200px]">
        {hookLoading && !isAdding && (
             <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center rounded-xl">
               <Loader2 className="animate-spin text-indigo-600 h-8 w-8" />
             </div>
        )}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {materials.map(mat => (
            <div key={mat.id} className="p-4 border rounded-lg hover:border-indigo-300 transition-all bg-slate-50 hover:bg-white relative group">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-slate-800">{mat.name}</h3>
                <span className="text-xs text-slate-500 bg-white border px-2 py-1 rounded">{mat.category}</span>
              </div>
              <div className="flex items-end gap-2 mb-2">
                <span className="text-3xl font-bold text-slate-900">{mat.quantity}</span>
                <span className="text-sm text-slate-500 mb-1">{mat.unit}</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide">{branches.find(b => b.id === mat.branch_id)?.code || '---'}</span>
                 {mat.quantity <= mat.min_threshold && (
                    <div className="text-xs text-red-600 font-medium flex items-center gap-1 bg-red-50 p-1 rounded">
                        <AlertTriangle size={12} />
                        Baixo
                    </div>
                )}
              </div>
              
              {/* Action Buttons (visible on hover) */}
              <div className="absolute top-2 right-2 flex gap-1 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleEdit(mat)}
                  className="p-1.5 bg-white border border-slate-200 text-blue-600 hover:bg-blue-50 rounded shadow-sm"
                  title="Editar Quantidade/Detalhes"
                >
                  <Edit size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(mat.id)}
                  className="p-1.5 bg-white border border-slate-200 text-red-600 hover:bg-red-50 rounded shadow-sm"
                  title="Excluir Material"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
        {materials.length === 0 && !hookLoading && (
           <div className="text-center text-slate-400 py-8">Nenhum material cadastrado.</div>
        )}
      </div>
    </div>
  );
};
