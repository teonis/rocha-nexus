import React, { useState } from 'react';
import { Edit2, Trash2, Loader2, AlertCircle, Save, X } from 'lucide-react';
import { useUserManagement } from '@/hooks/useUserManagement';
import { useRoles } from '@/hooks/useRoles';
import { User } from '@/types';

export const UserManagement = () => {
  const { users, loading, error, updateUserRole, updateUserInfo, deleteUser } = useUserManagement();
  const { roles } = useRoles();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<User>>({});
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleEdit = (user: User) => {
    setEditingId(user.id);
    setEditData(user);
  };

  const handleSave = async (userId: string) => {
    try {
      setProcessingId(userId);
      await updateUserInfo(userId, editData);
      setEditingId(null);
    } catch (err) {
      alert('Erro ao salvar: ' + (err as any).message);
    } finally {
      setProcessingId(null);
    }
  };

  const handleRoleChange = async (userId: string, roleId: string) => {
    try {
      setProcessingId(userId);
      await updateUserRole(userId, roleId);
    } catch (err) {
      alert('Erro ao alterar role: ' + (err as any).message);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (userId: string, userName: string) => {
    if (!confirm(`Tem certeza que deseja deletar ${userName}?`)) return;
    try {
      setProcessingId(userId);
      await deleteUser(userId);
    } catch (err) {
      alert('Erro ao deletar: ' + (err as any).message);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading && users.length === 0) {
    return <div className="flex items-center justify-center h-96"><Loader2 className="animate-spin text-indigo-600 h-8 w-8" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Gerenciamento de Usuários</h2>
        <p className="text-slate-500 mt-1">Gerencie usuários, roles e permissões.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={18} />
          <div className="text-red-700 text-sm">{error}</div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-medium border-b">
              <tr>
                <th className="p-4">Nome</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t hover:bg-slate-50">
                  {editingId === user.id ? (
                    <>
                      <td className="p-4">
                        <input
                          type="text"
                          value={editData.name || ''}
                          onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                          className="w-full px-2 py-1 border border-slate-300 rounded"
                        />
                      </td>
                      <td className="p-4 text-slate-500">{user.email}</td>
                      <td className="p-4">
                        <select
                          value={editData.role_id || ''}
                          onChange={(e) => setEditData({ ...editData, role_id: e.target.value })}
                          className="px-2 py-1 border border-slate-300 rounded"
                        >
                          <option value="">Selecione um role</option>
                          {roles.map((role) => (
                            <option key={role.id} value={role.id}>{role.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded text-xs bg-emerald-100 text-emerald-700">
                          Aprovado
                        </span>
                      </td>
                      <td className="p-4 flex gap-2">
                        <button
                          onClick={() => handleSave(user.id)}
                          disabled={processingId === user.id}
                          className="text-emerald-600 hover:text-emerald-700 p-1 disabled:opacity-50"
                        >
                          {processingId === user.id ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-slate-600 hover:text-slate-700 p-1"
                        >
                          <X size={16} />
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-4 font-medium text-slate-900">{user.name}</td>
                      <td className="p-4">{user.email}</td>
                      <td className="p-4">
                        <select
                          value={user.role_id || ''}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          disabled={processingId === user.id}
                          className="px-2 py-1 border border-slate-300 rounded disabled:opacity-50"
                        >
                          <option value="">Sem role</option>
                          {roles.map((role) => (
                            <option key={role.id} value={role.id}>{role.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded text-xs bg-emerald-100 text-emerald-700">
                          Aprovado
                        </span>
                      </td>
                      <td className="p-4 flex gap-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="text-indigo-600 hover:text-indigo-700 p-1"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(user.id, user.name)}
                          disabled={processingId === user.id}
                          className="text-red-600 hover:text-red-700 p-1 disabled:opacity-50"
                        >
                          {processingId === user.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && !loading && (
          <div className="p-8 text-center text-slate-400">
            Nenhum usuário aprovado encontrado.
          </div>
        )}
      </div>
    </div>
  );
};