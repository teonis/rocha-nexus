
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { AlertCircle, TrendingUp, Package, FileText, Receipt } from 'lucide-react';
import { useAssets } from '@/hooks/useAssets';
import { useMaintenance } from '@/hooks/useMaintenance';
import { useMaterials } from '@/hooks/useMaterials';
import { useDocuments } from '@/hooks/useDocuments';
import { useInvoices } from '@/hooks/useInvoices';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

interface DashboardProps {
  branchId: string | null;
  showAll: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ branchId, showAll }) => {
  const { assets } = useAssets(branchId, showAll);
  const { maintenance } = useMaintenance(branchId, showAll);
  const { materials } = useMaterials(branchId, showAll);
  const { documents } = useDocuments(branchId, showAll);
  const { invoices } = useInvoices(branchId, showAll);
  
  // KPI Calculations
  const totalAssetsValue = assets.reduce((acc, curr) => acc + (curr.value || 0), 0);
  const pendingMaintenance = maintenance.filter(m => m.status === 'Pendente').length;
  const lowStockMaterials = materials.filter(m => m.quantity <= m.min_threshold).length;
  const pendingInvoices = invoices.filter(i => i.status === 'Pendente').length;
  const urgentDocs = documents.filter(d => d.analysis?.urgency === 'Alta' || d.analysis?.urgency === 'Crítica').length;

  // Chart Data
  const assetStatusData = [
    { name: 'Ativo', value: assets.filter(a => a.status === 'Ativo').length },
    { name: 'Manutenção', value: assets.filter(a => a.status === 'Em Manutenção').length },
    { name: 'Baixado', value: assets.filter(a => a.status === 'Baixado').length },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h2 className="text-3xl font-bold text-slate-800">Visão Geral Executiva</h2>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-slate-500">Valor Patrimonial</h3>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(totalAssetsValue)}
          </div>
          <p className="text-xs text-slate-500 mt-1">{assets.length} ativos</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-slate-500">Manutenções</h3>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{pendingMaintenance}</div>
          <p className="text-xs text-slate-500 mt-1">Pendentes</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-slate-500">Estoque Baixo</h3>
            <Package className="h-4 w-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{lowStockMaterials}</div>
          <p className="text-xs text-slate-500 mt-1">Materiais críticos</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-slate-500">Docs Urgentes</h3>
            <FileText className="h-4 w-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{urgentDocs}</div>
          <p className="text-xs text-slate-500 mt-1">Ação requerida</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-slate-500">Faturas</h3>
            <Receipt className="h-4 w-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{pendingInvoices}</div>
          <p className="text-xs text-slate-500 mt-1">A pagar</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Composição do Patrimônio</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={assetStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {assetStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        
         <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-center">
             <div className="text-center">
                 <h3 className="text-lg font-semibold text-slate-800 mb-2">Próximas Manutenções</h3>
                 {maintenance.length === 0 ? (
                     <p className="text-slate-400">Nenhuma tarefa agendada.</p>
                 ) : (
                     <div className="space-y-3 w-full">
                         {maintenance.slice(0, 4).map(m => (
                             <div key={m.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg w-full min-w-[300px]">
                                 <span className="text-sm font-medium text-slate-700">{m.description}</span>
                                 <span className="text-xs text-slate-500">{new Date(m.scheduled_date).toLocaleDateString()}</span>
                             </div>
                         ))}
                     </div>
                 )}
             </div>
         </div>
      </div>
    </div>
  );
};
