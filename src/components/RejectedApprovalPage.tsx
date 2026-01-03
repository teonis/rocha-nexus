import React from 'react';
import { XCircle, LogOut, RefreshCcw } from 'lucide-react';
import { supabase } from '@/services/supabaseClient';

interface RejectedApprovalPageProps {
  reason?: string;
}

export const RejectedApprovalPage: React.FC<RejectedApprovalPageProps> = ({ reason }) => {
  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-xl p-8 text-center border border-red-100">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle className="w-10 h-10 text-red-600" />
        </div>
        
        <h2 className="text-2xl font-bold text-slate-800 mb-3">
          Cadastro Rejeitado
        </h2>
        
        <p className="text-slate-600 mb-4">
          Infelizmente sua solicitação de acesso foi negada pelo administrador.
        </p>

        {reason && (
          <div className="bg-red-50 rounded-lg p-4 mb-8 text-left border-l-4 border-red-400">
            <p className="text-xs text-red-500 font-bold uppercase mb-1">Motivo:</p>
            <p className="text-slate-700 italic">"{reason}"</p>
          </div>
        )}

        <div className="space-y-3">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
          >
            <RefreshCcw size={18} />
            Tentar Novamente
          </button>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-white border border-slate-300 text-slate-700 font-semibold py-3 rounded-xl hover:bg-slate-50 transition-all"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </div>
    </div>
  );
};
