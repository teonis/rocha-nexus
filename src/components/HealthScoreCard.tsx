import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface HealthScoreCardProps {
  score: number; // 0 to 100
  details?: { label: string; value: string }[];
}

export const HealthScoreCard: React.FC<HealthScoreCardProps> = ({ score, details }) => {
  // Determine color based on score
  const getColor = (s: number) => {
    if (s >= 80) return '#10b981'; // Emerald-500
    if (s >= 60) return '#3b82f6'; // Blue-500
    if (s >= 40) return '#f59e0b'; // Amber-500
    return '#ef4444'; // Red-500
  };

  const color = getColor(score);
  
  // Data for the donut chart
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score }
  ];

  const getLabel = (s: number) => {
    if (s >= 90) return 'Excelente';
    if (s >= 80) return 'Muito Bom';
    if (s >= 60) return 'Estável';
    if (s >= 40) return 'Atenção';
    return 'Crítico';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center justify-center relative overflow-hidden">
      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2 z-10">Saúde do Negócio</h3>
      
      <div className="h-48 w-full relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              startAngle={180}
              endAngle={0}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
            >
              <Cell key="score" fill={color} />
              <Cell key="remaining" fill="#e2e8f0" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
          <span className="text-4xl font-bold text-slate-800" style={{ color }}>{score}</span>
          <span className="text-xs font-semibold uppercase text-slate-400">/ 100</span>
        </div>
      </div>

      <div className={`mt-[-20px] px-3 py-1 rounded-full text-sm font-bold text-white z-10`} style={{ backgroundColor: color }}>
        {getLabel(score)}
      </div>

      {details && (
        <div className="w-full mt-6 space-y-2 border-t pt-4 z-10">
          {details.map((detail, idx) => (
            <div key={idx} className="flex justify-between text-xs text-slate-600">
              <span>{detail.label}</span>
              <span className="font-semibold">{detail.value}</span>
            </div>
          ))}
        </div>
      )}
      
      {/* Background decoration */}
      <div className="absolute bottom-0 w-full h-1/3 bg-gradient-to-t from-slate-50 to-transparent z-0" />
    </div>
  );
};