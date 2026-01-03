import React, { useState } from 'react';
import { useUserApprovals } from '@/hooks/useUserApprovals';
import { CheckCircle, XCircle, User as UserIcon, Loader2, ShieldAlert } from 'lucide-react';
import { User } from '@/types';

interface UserApprovalManagerProps {
  currentUser: User;
}

export const UserApprovalManager: React.FC<UserApprovalManagerProps> = ({ currentUser }) => {
  const { pendingUsers, loading, approveUser, rejectUser, isAdmin } = useUserApprovals(currentUser.email);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectModeId, setRejectModeId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-400">
        <ShieldAlert size={48} className="mb-4 text-slate-300" />
        <h3 className="text-lg font-semibold">Acesso Restrito</h3>
        <p>Apenas o administrador principal pode gerenciar aprovações.</p>
      </div>
    );
  }

  const handleApprove = async (userId: string) => {
    if (!window.confirm("Confirmar aprovação deste usuário?")) return;
    setProcessingId(userId);
    await approveUser(userId, currentUser.id);
    setProcessingId(null);
  };

  const handleReject = async (userId: string) => {
    if (!rejectReason.trim()) {
      alert("Por favor, informe o motivo da rejeição.");
      return;
    }
    setProcessingId(userId);
    await rejectUser(userId, currentUser.id, rejectReason);
    setProcessingId(null);
    setRejectModeId(null);
    setRejectReason('');
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Aprovações Pendentes</h2>
           <p className="text-slate-500">Gerencie solicitações de acesso ao sistema.</p>
        </div>
        <div className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">
          {pendingUsers.length} pendentes
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[300px]">
        {loading && pendingUsers.length === 0 ? (
          <div className="flex items-center justify-center h-64">
             <Loader2 className="animate-spin text-indigo-600 h-8 w-8" />
          </div>
        ) : pendingUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
             <CheckCircle size={48} className="mb-4 text-slate-200" />
             <p>Nenhuma solicitação pendente no momento.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingUsers.map(user => (
              <div key={user.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center text-slate-500">
                    {user.avatar ? <img src={user.avatar} className="w-full h-full rounded-full object-cover" /> : <UserIcon size={24} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{user.name || 'Sem nome'}</h3>
                    <p className="text-sm text-slate-500">{user.email}</p>
                    <p className="text-xs text-slate-400 mt-1">Solicitado em: {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</p>
                  </div>
                </div>

                {rejectModeId === user.id ? (
                  <div className="flex-1 md:max-w-md flex flex-col gap-2 bg-red-50 p-3 rounded-lg border border-red-100 animate-in fade-in">
                    <label className="text-xs font-bold text-red-700">Motivo da Rejeição:</label>
                    <textarea 
                      className="w-full p-2 text-sm border border-red-200 rounded focus:outline-none focus:border-red-400"
                      rows={2}
                      placeholder="Ex: Não pertence à organização..."
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => { setRejectModeId(null); setRejectReason(''); }}
                        className="px-3 py-1 text-xs text-slate-600 hover:bg-slate-200 rounded"
                        disabled={processingId === user.id}
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={() => handleReject(user.id)}
                        className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 flex items-center gap-1"
                        disabled={processingId === user.id}
                      >
                        {processingId === user.id && <Loader2 size={12} className="animate-spin" />}
                        Confirmar Rejeição
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => handleApprove(user.id)}
                      disabled={processingId === user.id}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition shadow-sm disabled:opacity-50"
                    >
                      {processingId === user.id ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                      Aprovar
                    </button>
                    <button 
                      onClick={() => setRejectModeId(user.id)}
                      disabled={processingId === user.id}
                      className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 hover:text-red-600 transition shadow-sm disabled:opacity-50"
                    >
                      <XCircle size={18} />
                      Rejeitar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
