import React from 'react';
import { useMaterials } from '@/hooks/useMaterials';
import { useDocuments } from '@/hooks/useDocuments';
import { useMaintenance } from '@/hooks/useMaintenance';
import { AlertTriangle, X, ArrowRight } from 'lucide-react';

export const AlertBanner: React.FC = () => {
  const { materials } = useMaterials();
  const { documents } = useDocuments();
  const { maintenance } = useMaintenance();
  const [visible, setVisible] = React.useState(true);

  if (!visible) return null;

  // Logic for alerts
  const lowStock = materials.filter(m => m.quantity <= m.min_threshold);
  const urgentDocs = documents.filter(d => d.analysis?.urgency === 'Crítica' || d.analysis?.urgency === 'Alta');
  const delayedTasks = maintenance.filter(m => m.status === 'Pendente' && new Date(m.scheduled_date) < new Date());

  const alerts = [
    lowStock.length > 0 && { type: 'critical', msg: `${lowStock.length} materiais com estoque crítico.` },
    urgentDocs.length > 0 && { type: 'high', msg: `${urgentDocs.length} documentos requerem atenção imediata.` },
    delayedTasks.length > 0 && { type: 'warning', msg: `${delayedTasks.length} manutenções atrasadas.` }
  ].filter(Boolean) as {type: string, msg: string}[];

  if (alerts.length === 0) return null;

  const topAlert = alerts[0];
  const colorClass = topAlert.type === 'critical' ? 'bg-red-600' : topAlert.type === 'high' ? 'bg-orange-600' : 'bg-amber-500';

  return (
    <div className={`${colorClass} text-white px-4 py-3 shadow-md relative animate-in slide-in-from-top`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-1.5 rounded-full">
            <AlertTriangle size={16} className="text-white" />
          </div>
          <span className="font-medium text-sm md:text-base">
            <span className="font-bold uppercase tracking-wider text-xs bg-white/20 px-2 py-0.5 rounded mr-2">Atenção</span>
            {topAlert.msg}
          </span>
          {alerts.length > 1 && (
             <span className="text-xs bg-black/20 px-2 py-0.5 rounded-full">+{alerts.length - 1} outros alertas</span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <button className="hidden md:flex items-center gap-1 text-xs font-bold uppercase tracking-wide hover:underline">
            Resolver <ArrowRight size={12} />
          </button>
          <button onClick={() => setVisible(false)} className="text-white/80 hover:text-white">
            <X size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
