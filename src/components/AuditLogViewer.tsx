import React, { useState } from 'react';
import { useAuditLog } from '@/hooks/useAuditLog';
import { Search, Clock, User, Database, Activity, Loader2 } from 'lucide-react';

export const AuditLogViewer: React.FC = () => {
  const { logs, loading } = useAuditLog();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState<string>('ALL');

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      (log.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) || '') ||
      log.table_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      JSON.stringify(log.details).toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAction = filterAction === 'ALL' || log.action === filterAction;
    
    return matchesSearch && matchesAction;
  });

  const getActionColor = (action: string) => {
    switch(action) {
      case 'CREATE': return 'text-emerald-600 bg-emerald-50';
      case 'UPDATE': return 'text-blue-600 bg-blue-50';
      case 'DELETE': return 'text-red-600 bg-red-50';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Log de Auditoria</h2>
           <p className="text-slate-500">Rastreabilidade completa de ações no sistema.</p>
        </div>
        <div className="flex gap-2">
           <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400 h-4 w-4" />
              <input 
                type="text" 
                placeholder="Buscar logs..." 
                className="pl-9 pr-4 py-2 border rounded-lg text-sm w-64 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           <select 
             className="border rounded-lg px-3 py-2 text-sm bg-white outline-none"
             value={filterAction}
             onChange={e => setFilterAction(e.target.value)}
           >
             <option value="ALL">Todas Ações</option>
             <option value="CREATE">Criação</option>
             <option value="UPDATE">Edição</option>
             <option value="DELETE">Exclusão</option>
           </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
         {loading ? (
           <div className="flex items-center justify-center h-64">
             <Loader2 className="animate-spin text-indigo-600 h-8 w-8" />
           </div>
         ) : (
           <div className="overflow-x-auto">
             <table className="w-full text-left text-sm">
               <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-medium">
                 <tr>
                   <th className="px-6 py-4">Data/Hora</th>
                   <th className="px-6 py-4">Usuário</th>
                   <th className="px-6 py-4">Ação</th>
                   <th className="px-6 py-4">Módulo</th>
                   <th className="px-6 py-4">Detalhes</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-200 text-slate-600">
                 {filteredLogs.map(log => (
                   <tr key={log.id} className="hover:bg-slate-50 transition">
                     <td className="px-6 py-4 whitespace-nowrap">
                       <div className="flex items-center gap-2">
                         <Clock size={14} className="text-slate-400" />
                         {new Date(log.created_at).toLocaleString()}
                       </div>
                     </td>
                     <td className="px-6 py-4">
                       <div className="flex items-center gap-2">
                         <User size={14} className="text-slate-400" />
                         <span className="font-medium text-slate-900">{log.user_email || log.user_id.substring(0,8)}</span>
                       </div>
                     </td>
                     <td className="px-6 py-4">
                       <span className={`px-2 py-1 rounded-md text-xs font-bold ${getActionColor(log.action)}`}>
                         {log.action}
                       </span>
                     </td>
                     <td className="px-6 py-4">
                       <div className="flex items-center gap-2 uppercase text-xs font-semibold tracking-wide">
                         <Database size={14} className="text-slate-400" />
                         {log.table_name}
                       </div>
                     </td>
                     <td className="px-6 py-4 max-w-xs truncate" title={JSON.stringify(log.details, null, 2)}>
                       <span className="font-mono text-xs text-slate-500">
                         {JSON.stringify(log.details)}
                       </span>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
             {filteredLogs.length === 0 && (
               <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
                 <Activity size={32} className="opacity-50" />
                 <p>Nenhum registro encontrado.</p>
               </div>
             )}
           </div>
         )}
      </div>
    </div>
  );
};
