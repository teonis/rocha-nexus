import { useAssets } from './useAssets';
import { useMaintenance } from './useMaintenance';
import { useMaterials } from './useMaterials';
import { useInvoices } from './useInvoices';
import { useDocuments } from './useDocuments';

export const useReports = () => {
  const { assets } = useAssets();
  const { maintenance } = useMaintenance();
  const { materials } = useMaterials();
  const { invoices } = useInvoices();
  const { documents } = useDocuments();

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateAssetReport = () => {
    const header = ['ID,Nome,Categoria,Localização,Valor,Status,Data Compra\n'];
    const rows = assets.map(a => 
      `${a.asset_number || a.id},"${a.name}",${a.category},"${a.location}",${a.value},${a.status},${a.purchase_date}`
    );
    downloadCSV(header.concat(rows).join('\n'), `relatorio_patrimonio_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const generateMaintenanceReport = () => {
    const header = ['ID,Descrição,Patrimônio,Data Agendada,Custo,Status,Prioridade\n'];
    const rows = maintenance.map(m => 
      `${m.id},"${m.description}",${m.asset_name || m.asset_id},${m.scheduled_date},${m.cost},${m.status},${m.priority}`
    );
    downloadCSV(header.concat(rows).join('\n'), `relatorio_manutencao_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const generateFinancialReport = () => {
    const header = ['ID,Fornecedor,Vencimento,Valor,Status\n'];
    const rows = invoices.map(i => 
      `${i.invoice_number},"${i.supplier}",${i.due_date},${i.amount},${i.status}`
    );
    downloadCSV(header.concat(rows).join('\n'), `relatorio_financeiro_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const getSummaryStats = () => {
    return {
      totalAssetsValue: assets.reduce((sum, a) => sum + (a.value || 0), 0),
      totalMaintenanceCost: maintenance.reduce((sum, m) => sum + (m.cost || 0), 0),
      pendingInvoicesAmount: invoices.filter(i => i.status === 'Pendente').reduce((sum, i) => sum + (i.amount || 0), 0),
      analyzedDocsCount: documents.filter(d => d.is_analyzed).length,
      lowStockCount: materials.filter(m => m.quantity <= m.min_threshold).length
    };
  };

  return {
    generateAssetReport,
    generateMaintenanceReport,
    generateFinancialReport,
    getSummaryStats
  };
};
