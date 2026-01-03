import React from 'react';
import { useReports } from '@/hooks/useReports';
import { FileText, Download, Printer, PieChart, TrendingUp, DollarSign } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { generateAssetReport, generateMaintenanceReport, generateFinancialReport, getSummaryStats } = useReports();
  const stats = getSummaryStats();

  const ReportCard = ({ title, desc, icon: Icon, action, color }: any) => (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${color}`}>
        <Icon className="text-white" size={24} />
      </div>
      <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 mb-6">{desc}</p>
      <div className="flex gap-2">
        <button 
          onClick={action}
          className="flex-1 flex items-center justify-center gap-2 bg-slate-900 text-white py-2 rounded-lg hover:bg-slate-800 transition text-sm font-medium"
        >
          <Download size={16} /> CSV
        </button>
        <button 
          onClick={() => window.print()}
          className="px-3 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition"
          title="Imprimir visualização"
        >
          <Printer size={18} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Central de Relatórios</h2>
        <p className="text-slate-500">Exporte dados e visualize métricas consolidadas.</p>
      </div>

      {/* Summary Section for Print View */}
      <div className="bg-slate-900 text-white rounded-2xl p-8 grid grid-cols-1 md:grid-cols-3 gap-8 shadow-xl">
        <div className="flex flex-col">
          <span className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">Patrimônio Total</span>
          <span className="text-3xl font-bold text-emerald-400">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.totalAssetsValue)}
          </span>
        </div>
        <div className="flex flex-col border-t md:border-t-0 md:border-l border-slate-700 pt-4 md:pt-0 md:pl-8">
          <span className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">Custo Manutenção</span>
          <span className="text-3xl font-bold text-amber-400">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.totalMaintenanceCost)}
          </span>
        </div>
        <div className="flex flex-col border-t md:border-t-0 md:border-l border-slate-700 pt-4 md:pt-0 md:pl-8">
          <span className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">Faturas Pendentes</span>
          <span className="text-3xl font-bold text-rose-400">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.pendingInvoicesAmount)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ReportCard 
          title="Relatório Patrimonial" 
          desc="Listagem completa de ativos, localizações, valores e depreciação acumulada."
          icon={PieChart}
          color="bg-indigo-600"
          action={generateAssetReport}
        />
        <ReportCard 
          title="Relatório de Manutenção" 
          desc="Histórico de serviços, custos, tempos de parada e agendamentos futuros."
          icon={TrendingUp}
          color="bg-amber-500"
          action={generateMaintenanceReport}
        />
        <ReportCard 
          title="Relatório Financeiro" 
          desc="Fluxo de caixa de faturas, vencimentos e previsões de gastos."
          icon={DollarSign}
          color="bg-emerald-600"
          action={generateFinancialReport}
        />
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex gap-3 text-yellow-800 text-sm">
        <FileText size={20} />
        <p>Para relatórios personalizados ou em formato PDF com layout específico, utilize a opção "Imprimir" do navegador e selecione "Salvar como PDF".</p>
      </div>
    </div>
  );
};
