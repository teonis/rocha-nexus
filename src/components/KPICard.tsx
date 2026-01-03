import React, { ReactNode } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export type KPIStatus = 'normal' | 'warning' | 'critical' | 'success';
export type KPIColor = 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'slate';

interface KPICardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: {
    value: number; // percentage
    label?: string;
  };
  icon: ReactNode;
  color: KPIColor;
  status?: KPIStatus;
  onClick?: () => void;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  unit,
  trend,
  icon,
  color,
  status = 'normal',
  onClick
}) => {
  // Color mappings
  const colorStyles = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    yellow: 'bg-amber-50 text-amber-600 border-amber-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    slate: 'bg-slate-50 text-slate-600 border-slate-200',
  };

  const iconStyles = {
    blue: 'bg-blue-100',
    green: 'bg-emerald-100',
    red: 'bg-red-100',
    yellow: 'bg-amber-100',
    purple: 'bg-purple-100',
    slate: 'bg-slate-100',
  };

  // Status border logic
  const getBorderClass = () => {
    switch (status) {
      case 'critical': return 'border-l-4 border-l-red-500';
      case 'warning': return 'border-l-4 border-l-amber-500';
      case 'success': return 'border-l-4 border-l-emerald-500';
      default: return 'border-l-4 border-l-transparent'; // Keep spacing consistent
    }
  };

  return (
    <div 
      className={`bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between transition-all duration-200 ${getBorderClass()} ${onClick ? 'cursor-pointer hover:shadow-md hover:scale-[1.02]' : ''}`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-sm font-medium text-slate-500 mb-1">{title}</h3>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-slate-800">
              {value}
            </span>
            {unit && <span className="text-sm text-slate-500 font-medium">{unit}</span>}
          </div>
        </div>
        <div className={`p-3 rounded-lg ${iconStyles[color]} ${colorStyles[color].split(' ')[1]}`}>
          {icon}
        </div>
      </div>

      {trend && (
        <div className="flex items-center gap-2 text-xs">
          <span className={`flex items-center gap-1 font-semibold px-1.5 py-0.5 rounded ${
            trend.value > 0 ? 'bg-emerald-100 text-emerald-700' : 
            trend.value < 0 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
          }`}>
            {trend.value > 0 ? <TrendingUp size={12} /> : trend.value < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
            {Math.abs(trend.value)}%
          </span>
          <span className="text-slate-400">{trend.label || 'vs. mês anterior'}</span>
        </div>
      )}
    </div>
  );
};