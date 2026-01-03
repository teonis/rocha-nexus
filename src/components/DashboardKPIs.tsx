import React from 'react';
import { KPICard, KPIStatus, KPIColor } from './KPICard';
import { HealthScoreCard } from './HealthScoreCard';
import { TrendChart } from './TrendChart';
import { CriticalAlertsWidget, Alert } from './CriticalAlertsWidget';
import { useKPIMetrics } from '@/hooks/useKPIMetrics';
import { 
  DollarSign, Wrench, Package, Receipt, Activity, 
  BarChart2, RefreshCcw, Loader2, AlertTriangle 
} from 'lucide-react';
import { User } from '@/types';

interface DashboardKPIsProps {
  branchId: string | null;
  showAll: boolean;
  user?: User | null; // Pass user for organization context
}

export const DashboardKPIs: React.FC<DashboardKPIsProps> = ({ branchId, showAll, user }) => {
  const { metrics, loading, error } = useKPIMetrics(user?.organization_id, (!showAll && branchId) ? branchId : null);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-indigo-600 h-10 w-10" />
          <p className="text-slate-500 font-medium">Calculando indicadores...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-bold text-red-700">Erro ao carregar Dashboard</h3>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  // Generate Alerts based on metrics
  const alerts: Alert[] = [];
  
  if (metrics.overdueMaintenance > 0) {
    alerts.push({
      id: 'maint-1',
      type: metrics.overdueMaintenance > 5 ? 'critical' : 'warning',
      title: 'Manutenções Atrasadas',
      description: `Existem ${metrics.overdueMaintenance} ordens de serviço pendentes vencidas.`,
      action: 'Ver Agenda'
    });
  }

  if (metrics.criticalStockItems > 0) {
    alerts.push({
      id: 'stock-1',
      type: 'critical',
      title: 'Estoque Crítico',
      description: `${metrics.criticalStockItems} itens estão abaixo do nível mínimo de segurança.`,
      action: 'Repor'
    });
  }

  if (metrics.overdueInvoices > 0) {
    alerts.push({
      id: 'fin-1',
      type: 'warning',
      title: 'Faturas Vencidas',
      description: `${metrics.overdueInvoices} faturas requerem pagamento (${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(metrics.overdueInvoicesValue)}).`,
      action: 'Financeiro'
    });
  }

  if (metrics.assetUtilization < 70) {
    alerts.push({
      id: 'asset-1',
      type: 'info',
      title: 'Baixa Utilização de Ativos',
      description: 'A taxa de ativos em uso está abaixo do ideal (70%). Verifique itens parados.',
    });
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Visão Estratégica</h2>
          <p className="text-slate-500 mt-1">Monitoramento em tempo real do desempenho operacional.</p>
        </div>
        <div className="text-xs text-slate-400 font-mono">
          Atualizado: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Row 1: Primary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          title="Valor Patrimonial" 
          value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(metrics.totalAssetValue)}
          icon={<DollarSign size={24} />}
          color="blue"
          trend={{ value: 2.5, label: 'vs. mês passado' }}
        />
        <KPICard 
          title="Manutenções Vencidas" 
          value={metrics.overdueMaintenance}
          unit="tarefas"
          icon={<Wrench size={24} />}
          color="red"
          status={metrics.overdueMaintenance > 0 ? 'critical' : 'normal'}
        />
        <KPICard 
          title="Estoque Crítico" 
          value={metrics.criticalStockItems}
          unit="itens"
          icon={<Package size={24} />}
          color="yellow"
          status={metrics.criticalStockItems > 0 ? 'warning' : 'normal'}
        />
        <KPICard 
          title="Faturas Pendentes" 
          value={metrics.overdueInvoices}
          unit={`(R$ ${metrics.overdueInvoicesValue})`}
          icon={<Receipt size={24} />}
          color="purple"
          status={metrics.overdueInvoices > 0 ? 'warning' : 'normal'}
        />
      </div>

      {/* Row 2: Health Score + Secondary Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <HealthScoreCard 
            score={Math.round(metrics.healthScore)} 
            details={[
              { label: 'Eficiência Op.', value: `${metrics.maintenanceEfficiency}%` },
              { label: 'Utilização', value: `${metrics.assetUtilization}%` },
              { label: 'Risco Financeiro', value: metrics.overdueInvoices > 0 ? 'Alto' : 'Baixo' }
            ]}
          />
        </div>
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
           <KPICard 
            title="Utilização de Ativos" 
            value={metrics.assetUtilization}
            unit="%"
            icon={<Activity size={24} />}
            color="green"
            trend={{ value: 1.2 }}
          />
           <KPICard 
            title="Eficiência Manutenção" 
            value={metrics.maintenanceEfficiency}
            unit="%"
            icon={<BarChart2 size={24} />}
            color="slate"
          />
           <KPICard 
            title="Giro de Estoque (Est.)" 
            value={metrics.stockTurnover}
            unit="dias"
            icon={<RefreshCcw size={24} />}
            color="blue"
          />
          
          {/* Trends embedded in this row section for mobile/tablet optimization if needed, 
              but let's put charts below as requested */}
        </div>
      </div>

      {/* Row 3: Alerts + Main Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <CriticalAlertsWidget alerts={alerts} />
        </div>
        <div className="lg:col-span-2">
           <TrendChart 
             title="Evolução do Patrimônio (Últimos 4 Meses)"
             data={metrics.trends.assetValue}
             dataKey="value"
             xAxisKey="name"
             type="line"
             color="#4f46e5" // Indigo-600
             height={320}
           />
        </div>
      </div>

      {/* Row 4: Secondary Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <TrendChart 
             title="Performance de Manutenção"
             data={metrics.trends.maintenance}
             dataKey="completed"
             xAxisKey="name"
             type="bar"
             color="#10b981" // Emerald-500
             height={250}
           />
           {/* Placeholder for future chart or more detailed breakdown */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-6 text-white flex flex-col justify-center">
              <h3 className="text-xl font-bold mb-2">Recomendação da IA</h3>
              <p className="opacity-90 mb-4">
                Com base nos dados atuais, recomenda-se priorizar a manutenção dos equipamentos da sede principal para evitar depreciação acelerada. O estoque de descartáveis precisa de reposição imediata.
              </p>
              <button className="bg-white/20 hover:bg-white/30 text-white font-semibold py-2 px-4 rounded-lg w-fit transition">
                Gerar Plano de Ação
              </button>
            </div>
      </div>
    </div>
  );
};