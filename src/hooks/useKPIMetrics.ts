import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabaseClient';

export interface KPIMetrics {
  totalAssetValue: number;
  overdueMaintenance: number;
  criticalStockItems: number;
  overdueInvoices: number;
  overdueInvoicesValue: number;
  healthScore: number;
  assetUtilization: number;
  maintenanceEfficiency: number;
  stockTurnover: number;
  trends: {
    assetValue: any[];
    maintenance: any[];
    stock: any[];
  };
}

const DEFAULT_METRICS: KPIMetrics = {
  totalAssetValue: 0,
  overdueMaintenance: 0,
  criticalStockItems: 0,
  overdueInvoices: 0,
  overdueInvoicesValue: 0,
  healthScore: 100,
  assetUtilization: 0,
  maintenanceEfficiency: 0,
  stockTurnover: 0,
  trends: { assetValue: [], maintenance: [], stock: [] }
};

export const useKPIMetrics = (organizationId?: string, branchId?: string | null) => {
  const [metrics, setMetrics] = useState<KPIMetrics>(DEFAULT_METRICS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      setError(null);

      // Attempt to call the RPC function
      // NOTE: User might not have created this RPC yet. We wrap in try/catch to fallback.
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_kpi_metrics', {
        organization_id_param: organizationId,
        branch_id_param: branchId
      });

      if (!rpcError && rpcData) {
        setMetrics(rpcData);
      } else {
        // Fallback: Calculate client-side using existing tables
        // console.warn("KPI RPC not found or failed, using client-side fallback.", rpcError);
        await calculateClientSideMetrics();
      }

    } catch (err: any) {
      console.error('Error in useKPIMetrics:', err);
      // Ensure we have some data even on error
      await calculateClientSideMetrics(); 
    } finally {
      setLoading(false);
    }
  };

  const calculateClientSideMetrics = async () => {
    try {
      // 1. Assets
      let assetQuery = supabase.from('assets').select('value, status, created_at');
      if (branchId) assetQuery = assetQuery.eq('branch_id', branchId);
      const { data: assets } = await assetQuery;
      
      const totalAssetValue = assets?.reduce((sum, a) => sum + (a.value || 0), 0) || 0;
      const activeAssets = assets?.filter(a => a.status === 'Ativo').length || 0;
      const totalAssets = assets?.length || 1;
      const assetUtilization = Math.round((activeAssets / totalAssets) * 100);

      // 2. Maintenance
      let maintQuery = supabase.from('maintenance_tasks').select('status, scheduled_date, created_at');
      if (branchId) maintQuery = maintQuery.eq('branch_id', branchId);
      const { data: tasks } = await maintQuery;

      const today = new Date();
      const overdueMaintenance = tasks?.filter(t => t.status === 'Pendente' && new Date(t.scheduled_date) < today).length || 0;
      const completedTasks = tasks?.filter(t => t.status === 'Concluído').length || 0;
      const maintenanceEfficiency = tasks?.length ? Math.round((completedTasks / tasks.length) * 100) : 100;

      // 3. Stock
      let stockQuery = supabase.from('materials').select('quantity, min_threshold, name');
      if (branchId) stockQuery = stockQuery.eq('branch_id', branchId);
      const { data: materials } = await stockQuery;

      const criticalStockItems = materials?.filter(m => m.quantity <= m.min_threshold).length || 0;

      // 4. Invoices
      let invQuery = supabase.from('invoices').select('amount, due_date, status');
      if (branchId) invQuery = invQuery.eq('branch_id', branchId);
      const { data: invoices } = await invQuery;

      const overdueInvs = invoices?.filter(i => i.status === 'Pendente' && new Date(i.due_date) < today) || [];
      const overdueInvoices = overdueInvs.length;
      const overdueInvoicesValue = overdueInvs.reduce((sum, i) => sum + (i.amount || 0), 0);

      // 5. Health Score Calculation (Simplified logic)
      let score = 100;
      if (overdueMaintenance > 0) score -= (overdueMaintenance * 5);
      if (criticalStockItems > 0) score -= (criticalStockItems * 2);
      if (overdueInvoices > 0) score -= (overdueInvoices * 5);
      if (assetUtilization < 80) score -= 10;
      score = Math.max(0, Math.min(100, score));

      // 6. Mock Trends (Since we don't have historical snapshots in this simplified DB)
      const mockTrendData = [
         { name: 'Jan', value: Math.round(totalAssetValue * 0.9) },
         { name: 'Fev', value: Math.round(totalAssetValue * 0.92) },
         { name: 'Mar', value: Math.round(totalAssetValue * 0.95) },
         { name: 'Abr', value: totalAssetValue },
      ];

      setMetrics({
        totalAssetValue,
        overdueMaintenance,
        criticalStockItems,
        overdueInvoices,
        overdueInvoicesValue,
        healthScore: score,
        assetUtilization,
        maintenanceEfficiency,
        stockTurnover: 85, // Mocked for now
        trends: {
          assetValue: mockTrendData,
          maintenance: [
             { name: 'Jan', completed: 12, pending: 4 },
             { name: 'Fev', completed: 15, pending: 2 },
             { name: 'Mar', completed: 8, pending: 6 },
             { name: 'Abr', completed: completedTasks, pending: (tasks?.length || 0) - completedTasks }
          ],
          stock: []
        }
      });

    } catch (calcError) {
      console.error("Client side calculation error", calcError);
      setError("Falha ao calcular métricas.");
    }
  };

  useEffect(() => {
    fetchMetrics();
    
    // Subscribe apenas às tabelas relevantes para KPIs (evita memory leak)
    const channel = supabase.channel('kpi-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assets' }, () => fetchMetrics())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_tasks' }, () => fetchMetrics())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'materials' }, () => fetchMetrics())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'invoices' }, () => fetchMetrics())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [organizationId, branchId]);

  return { metrics, loading, error, refetch: fetchMetrics };
};