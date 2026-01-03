import React from 'react';
import { Clock, LogOut } from 'lucide-react';
import { supabase } from '@/services/supabaseClient';

interface PendingApprovalPageProps {
  registrationDate?: string;
}

export const PendingApprovalPage: React.FC<PendingApprovalPageProps> = ({ registrationDate }) => {
  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-xl p-8 text-center border border-slate-100">
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
          <Clock className="w-10 h-10 text-amber-600" />
        </div>
        
        <h2 className="text-2xl font-bold text-slate-800 mb-3">
          Aguardando Aprovação
        </h2>
        
        <p className="text-slate-600 mb-6 leading-relaxed">
          Seu cadastro foi realizado com sucesso e está sob análise. Um administrador irá revisar suas informações em breve.
        </p>

        <div className="bg-slate-50 rounded-lg p-4 mb-8 text-sm text-slate-500">
          <p>Solicitado em:</p>
          <p className="font-semibold text-slate-700">
            {registrationDate ? new Date(registrationDate).toLocaleDateString() : new Date().toLocaleDateString()}
          </p>
        </div>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 bg-white border border-slate-300 text-slate-700 font-semibold py-3 rounded-xl hover:bg-slate-50 transition-all"
        >
          <LogOut size={18} />
          Voltar para Login
        </button>
      </div>
    </div>
  );
};
