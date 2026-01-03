
import React, { useState, useMemo } from 'react';
import { Asset } from '@/types';
import { useAssets } from '@/hooks/useAssets';
import { useBranches } from '@/hooks/useBranches';
import { uploadFile } from '@/services/storageService';
import { useNotifications } from '@/hooks/useNotifications';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/utils';
import { ConfirmModal } from './ConfirmModal';
import { Search, Plus, Monitor, Armchair, Box, Save, X, Hash, MapPin, Trash2, Edit, Loader2, Image as ImageIcon } from 'lucide-react';

interface AssetManagerProps {
  branchId: string | null;
  showAll: boolean;
}

export const AssetManager: React.FC<AssetManagerProps> = ({ branchId, showAll }) => {
  const { assets, loading, createAsset, updateAsset, deleteAsset } = useAssets(branchId, showAll);
  const { branches } = useBranches();
  const { addNotification } = useNotifications();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  
  // Modal de confirmação
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState<string | null>(null);

  // Debounce para busca
  const debouncedSearch = useDebounce(searchTerm, 300);

  const [newItem, setNewItem] = useState<Partial<Asset>>({
    name: '',
    category: 'Mobiliário',
    location: '',
    value: 0,
    status: 'Ativo',
    asset_number: '',
    image_url: '',
    branch_id: (!showAll && branchId) ? branchId : ''
  });

  const handleSave = async () => {
    if (!newItem.name) {
      addNotification('warning', 'Nome do ativo é obrigatório');
      return;
    }
    setActionLoading(true);
    try {
      let imageUrl = newItem.image_url;
      
      if (selectedImage) {
        const path = `asset_${Date.now()}_${selectedImage.name}`;
        imageUrl = await uploadFile('assets-images', path, selectedImage);
      }

      const assetData = { 
        ...newItem, 
        image_url: imageUrl,
        purchase_date: newItem.purchase_date || new Date().toISOString().split('T')[0],
        branch_id: newItem.branch_id || (branchId && !showAll ? branchId : undefined)
      };

      if (isEditing && newItem.id) {
        await updateAsset(newItem.id, assetData);
        addNotification('success', 'Ativo atualizado com sucesso!');
      } else {
        await createAsset(assetData);
        addNotification('success', 'Ativo cadastrado com sucesso!');
      }
      
      setIsAdding(false);
      setIsEditing(false);
      setNewItem({ name: '', category: 'Mobiliário', location: '', value: 0, status: 'Ativo', asset_number: '', image_url: '', branch_id: (!showAll && branchId) ? branchId : '' });
      setSelectedImage(null);
    } catch (e: any) {
      addNotification('error', e.message || 'Erro ao salvar ativo');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = (asset: Asset) => {
    setNewItem(asset);
    setIsEditing(true);
    setIsAdding(true);
  };

  const handleDeleteClick = (id: string) => {
    setAssetToDelete(id);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!assetToDelete) return;
    try {
      await deleteAsset(assetToDelete);
      addNotification('success', 'Ativo removido com sucesso');
    } catch (e: any) {
      addNotification('error', e.message || 'Erro ao remover ativo');
    } finally {
      setDeleteModalOpen(false);
      setAssetToDelete(null);
    }
  };

  // Filtro com debounce aplicado
  const filteredAssets = useMemo(() => {
    return assets.filter(a => 
      a.name.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
      (a.asset_number && a.asset_number.toLowerCase().includes(debouncedSearch.toLowerCase()))
    );
  }, [assets, debouncedSearch]);

  const getBranchName = (id?: string) => {
      const b = branches.find(b => b.id === id);
      return b ? b.code : '---';
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-800">Gestão de Patrimônio</h2>
          <button 
             onClick={() => { setIsAdding(true); setIsEditing(false); setNewItem({ branch_id: (!showAll && branchId) ? branchId : '' }); }}
             className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition"
          >
            <Plus size={18} /> Novo Ativo
          </button>
       </div>

       {isAdding && (
         <div className="bg-white p-6 rounded-xl shadow-md border border-indigo-100 relative">
            {actionLoading && <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" /></div>}
            
            <div className="flex justify-between mb-4">
              <h3 className="text-lg font-semibold">{isEditing ? 'Editar Ativo' : 'Novo Ativo'}</h3>
              <button onClick={() => setIsAdding(false)}><X size={20} className="text-slate-400" /></button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               <div>
                  <label className="text-xs font-medium text-slate-500">Nome</label>
                  <input type="text" className="w-full p-2 border rounded-lg" value={newItem.name || ''} onChange={e => setNewItem({...newItem, name: e.target.value})} />
               </div>
               <div>
                  <label className="text-xs font-medium text-slate-500">Categoria</label>
                  <select className="w-full p-2 border rounded-lg" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
                     <option>Mobiliário</option>
                     <option>Eletrônicos</option>
                     <option>Equipamento Médico</option>
                  </select>
               </div>
               <div>
                  <label className="text-xs font-medium text-slate-500">Sede</label>
                  <select 
                    className="w-full p-2 border rounded-lg" 
                    value={newItem.branch_id || ''} 
                    onChange={e => setNewItem({...newItem, branch_id: e.target.value})}
                    disabled={!showAll && !!branchId}
                  >
                     <option value="">Selecione...</option>
                     {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
               </div>
               <div>
                  <label className="text-xs font-medium text-slate-500">Valor</label>
                  <input type="number" className="w-full p-2 border rounded-lg" value={newItem.value || 0} onChange={e => setNewItem({...newItem, value: Number(e.target.value)})} />
               </div>
               <div>
                  <label className="text-xs font-medium text-slate-500">Localização (Sala/Setor)</label>
                  <input type="text" className="w-full p-2 border rounded-lg" value={newItem.location || ''} onChange={e => setNewItem({...newItem, location: e.target.value})} />
               </div>
               <div>
                  <label className="text-xs font-medium text-slate-500">Status</label>
                  <select className="w-full p-2 border rounded-lg" value={newItem.status} onChange={e => setNewItem({...newItem, status: e.target.value as any})}>
                     <option>Ativo</option>
                     <option>Em Manutenção</option>
                     <option>Baixado</option>
                  </select>
               </div>
               <div className="col-span-1 md:col-span-2 lg:col-span-3">
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Foto do Ativo</label>
                  <div className="flex items-center gap-2">
                     <label className="cursor-pointer bg-slate-100 px-3 py-2 rounded-lg hover:bg-slate-200 text-sm flex items-center gap-2">
                        <ImageIcon size={16} />
                        Escolher Arquivo
                        <input type="file" accept="image/*" className="hidden" onChange={e => setSelectedImage(e.target.files?.[0] || null)} />
                     </label>
                     {selectedImage && <span className="text-xs text-emerald-600">{selectedImage.name}</span>}
                  </div>
               </div>
            </div>
            
            <div className="mt-6 flex justify-end gap-2">
               <button onClick={() => setIsAdding(false)} className="px-4 py-2 border rounded-lg">Cancelar</button>
               <button onClick={handleSave} className="px-4 py-2 bg-emerald-600 text-white rounded-lg flex items-center gap-2">
                  <Save size={18} /> Salvar
               </button>
            </div>
         </div>
       )}

       <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b">
             <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400 h-4 w-4" />
                <input type="text" placeholder="Buscar..." className="w-full pl-9 p-2 border rounded-lg" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
             </div>
          </div>
          
          <table className="w-full text-left text-sm text-slate-600">
             <thead className="bg-slate-50 text-xs uppercase font-medium">
                <tr>
                   <th className="px-6 py-4">Ativo</th>
                   <th className="px-6 py-4">Sede</th>
                   <th className="px-6 py-4">Nº Patrimônio</th>
                   <th className="px-6 py-4">Local</th>
                   <th className="px-6 py-4">Valor</th>
                   <th className="px-6 py-4">Status</th>
                   <th className="px-6 py-4 text-right">Ações</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-200">
                {filteredAssets.map(asset => (
                   <tr key={asset.id}>
                      <td className="px-6 py-4 flex items-center gap-3">
                         {asset.image_url ? (
                            <img src={asset.image_url} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                         ) : (
                            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600"><Box size={20} /></div>
                         )}
                         <div>
                            <div className="font-medium text-slate-900">{asset.name}</div>
                            <div className="text-xs text-slate-500">{asset.category}</div>
                         </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs font-bold">{getBranchName(asset.branch_id)}</span>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs">{asset.asset_number || '---'}</td>
                      <td className="px-6 py-4">{asset.location}</td>
                      <td className="px-6 py-4 font-medium text-emerald-600">{formatCurrency(asset.value)}</td>
                      <td className="px-6 py-4"><span className="px-2 py-1 bg-slate-100 rounded text-xs">{asset.status}</span></td>
                      <td className="px-6 py-4 text-right">
                         <div className="flex justify-end gap-2">
                            <button onClick={() => handleEdit(asset)} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded"><Edit size={16} /></button>
                            <button onClick={() => handleDeleteClick(asset.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded"><Trash2 size={16} /></button>
                         </div>
                      </td>
                   </tr>
                ))}
             </tbody>
          </table>
          {loading && <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-indigo-600" /></div>}
          {!loading && filteredAssets.length === 0 && (
            <div className="p-12 text-center text-slate-400">Nenhum ativo encontrado.</div>
          )}
       </div>
       
       {/* Modal de Confirmação de Exclusão */}
       <ConfirmModal
         isOpen={deleteModalOpen}
         onClose={() => setDeleteModalOpen(false)}
         onConfirm={handleDeleteConfirm}
         title="Excluir Ativo"
         message="Tem certeza que deseja excluir este ativo permanentemente? Esta ação não pode ser desfeita."
         confirmText="Excluir"
         type="danger"
       />
    </div>
  );
};
