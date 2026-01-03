import React from 'react';
import { AlertCircle, AlertTriangle, Info, CheckCircle2, ArrowRight } from 'lucide-react';

export interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: string;
}

interface CriticalAlertsWidgetProps {
  alerts: Alert[];
  onActionClick?: (alert: Alert) => void;
}

export const CriticalAlertsWidget: React.FC<CriticalAlertsWidgetProps> = ({ alerts, onActionClick }) => {
  const getStyles = (type: string) => {
    switch(type) {
      case 'critical': return { bg: 'bg-red-50', border: 'border-l-red-500', text: 'text-red-700', icon: <AlertCircle size={20} className="text-red-500" /> };
      case 'warning': return { bg: 'bg-amber-50', border: 'border-l-amber-500', text: 'text-amber-700', icon: <AlertTriangle size={20} className="text-amber-500" /> };
      default: return { bg: 'bg-blue-50', border: 'border-l-blue-500', text: 'text-blue-700', icon: <Info size={20} className="text-blue-500" /> };
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          Alertas do Sistema
          {alerts.length > 0 && <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">{alerts.length}</span>}
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
        {alerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-lg border border-dashed border-slate-200">
            <CheckCircle2 size={40} className="text-emerald-500 mb-3" />
            <p className="text-slate-800 font-medium">Tudo certo por aqui!</p>
            <p className="text-slate-500 text-sm">Nenhum alerta crítico encontrado. Seu negócio está operando normalmente.</p>
          </div>
        ) : (
          alerts.map(alert => {
            const style = getStyles(alert.type);
            return (
              <div key={alert.id} className={`p-4 rounded-r-lg border-l-4 ${style.bg} ${style.border} flex justify-between items-start gap-3 transition hover:brightness-95`}>
                <div className="flex gap-3">
                  <div className="mt-0.5 flex-shrink-0">{style.icon}</div>
                  <div>
                    <h4 className={`text-sm font-bold ${style.text}`}>{alert.title}</h4>
                    <p className="text-xs text-slate-600 mt-1">{alert.description}</p>
                  </div>
                </div>
                {alert.action && (
                  <button 
                    onClick={() => onActionClick && onActionClick(alert)}
                    className="text-xs font-semibold uppercase tracking-wide flex items-center gap-1 hover:underline opacity-70 hover:opacity-100"
                  >
                    {alert.action} <ArrowRight size={12} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};