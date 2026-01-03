import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Box, Wrench, FileText, Receipt, Settings, Menu, X, Bell, LogOut, Loader2, Plus, FileBarChart, Activity, ShieldCheck, MapPin, Building2, Users, Shield } from 'lucide-react';
import { User } from './types';
import { DashboardKPIs } from './components/DashboardKPIs';
import { AssetManager } from './components/AssetManager';
import { DocumentCenter } from './components/DocumentCenter';
import { MaintenanceManager } from './components/MaintenanceManager';
import { MaterialManager } from './components/MaterialManager';
import { LoginPage } from './components/LoginPage';
import { PendingApprovalPage } from './components/PendingApprovalPage';
import { RejectedApprovalPage } from './components/RejectedApprovalPage';
import { UserApprovalManager } from './components/UserApprovalManager';
import { BranchSelector } from './components/BranchSelector';
import { BranchManagement } from './components/BranchManagement';
import { UserManagement } from './components/UserManagement';
import { PermissionManager } from './components/PermissionManager';
import { supabase } from './services/supabaseClient';
import { useInvoices } from './hooks/useInvoices';
import { uploadFile } from './services/storageService';
import { extractInvoiceData } from './services/geminiService';
import { NotificationCenter } from './components/NotificationCenter';
import { AlertBanner } from './components/AlertBanner';
import { ReportsPage } from './components/ReportsPage';
import { AuditLogViewer } from './components/AuditLogViewer';
import { useNotifications } from './hooks/useNotifications';
import { formatCurrency } from './utils';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'assets' | 'maintenance' | 'materials' | 'documents' | 'invoices' | 'reports' | 'audit' | 'admin' | 'branches' | 'users' | 'permissions'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Notifications
  const { addNotification } = useNotifications();

  // Branch State
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [showAllBranches, setShowAllBranches] = useState(true); // Default to global view

  // Invoice Logic (Hook called later with props)
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const { invoices, createInvoice } = useInvoices(selectedBranchId, showAllBranches);

  useEffect(() => {
    const initSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
            await fetchUserProfile(session.user.id, session.user.email!, session.user.user_metadata.full_name);
        } else {
            setSessionLoading(false);
        }
    };
    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        await fetchUserProfile(session.user.id, session.user.email!, session.user.user_metadata.full_name);
      } else {
        setUser(null);
        setSessionLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string, email: string, name: string) => {
      try {
          const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .maybeSingle();
          
          if (error) {
             const errorMsg = error.message || JSON.stringify(error);
             
             // HANDLE DB RECURSION ERROR (42P17)
             if (error.code === '42P17' || errorMsg.includes('infinite recursion')) {
                 if (email === 'teonisr@gmail.com') {
                     console.warn("Admin bypass for profile fetch (DB Error 42P17)");
                     // Force admin user object
                     setUser({ id: userId, email, name: name || 'Admin', status: 'approved', role: 'admin' });
                     return;
                 }
                 console.warn("User profile check failed: DB Infinite Recursion.");
             } else {
                 console.warn("Error fetching profile:", errorMsg);
             }
          }

          if (data) {
              setUser(data as User);
          } else {
              setUser({ id: userId, email: email, name: name || 'Usuário', status: 'pending' });
          }
      } catch (e: any) {
          console.error("Error fetching profile catch:", e.message || e);
          setUser({ id: userId, email: email, name: name || 'Usuário', status: 'pending' });
      } finally {
          setSessionLoading(false);
      }
  };

  const handleInvoiceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setInvoiceLoading(true);
    try {
      const url = await uploadFile('invoices', `inv_${Date.now()}`, file);
      const data = await extractInvoiceData(file);
      await createInvoice({ ...data, file_url: url, status: 'Pendente' });
      addNotification('success', 'Nota Fiscal processada com sucesso!');
    } catch (err: any) {
      addNotification('error', err.message || 'Erro ao processar nota fiscal');
    } finally {
      setInvoiceLoading(false);
      e.target.value = ''; // Reset input
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    addNotification('info', 'Logout realizado com sucesso');
    setTimeout(() => window.location.reload(), 500);
  };

  if (sessionLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600 h-8 w-8" /></div>;
  if (!user) return <LoginPage />;
  if (user.status === 'pending') return <PendingApprovalPage registrationDate={user.created_at} />;
  if (user.status === 'rejected') return <RejectedApprovalPage reason={user.rejection_reason} />;

  // Admin check - usar role do banco, com fallback para email legacy
  const isAdmin = user.role === 'admin' || user.email === 'teonisr@gmail.com';

  const NavItem = ({ id, icon: Icon, label }: any) => (
    <button onClick={() => { setActiveTab(id); if (window.innerWidth < 768) setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === id ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
      <Icon size={20} /> <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans relative">
      <NotificationCenter />
      
      <aside className={`fixed md:sticky top-0 h-screen bg-white border-r w-64 z-40 transition-transform flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2"><div className="bg-indigo-600 p-2 rounded-lg"><Box className="text-white h-5 w-5" /></div><span className="text-lg font-bold text-slate-800">ROCHA NEXUS</span></div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden"><X size={24} /></button>
        </div>
        
        <nav className="px-4 space-y-1 mt-2 flex-1 overflow-y-auto">
          <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Operacional</div>
          <NavItem id="dashboard" icon={LayoutDashboard} label="Visão Geral" />
          <NavItem id="assets" icon={Box} label="Patrimônio" />
          <NavItem id="maintenance" icon={Wrench} label="Manutenção" />
          <NavItem id="materials" icon={Box} label="Materiais" />
          
          <div className="px-4 py-2 mt-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Gestão</div>
          <NavItem id="documents" icon={FileText} label="Documentos IA" />
          <NavItem id="invoices" icon={Receipt} label="Financeiro" />
          <NavItem id="branches" icon={Building2} label="Sedes" />
          <NavItem id="reports" icon={FileBarChart} label="Relatórios" />
          <NavItem id="audit" icon={Activity} label="Auditoria" />
          
          {isAdmin && (
            <>
               <div className="px-4 py-2 mt-4 text-xs font-semibold text-indigo-400 uppercase tracking-wider">Administrador</div>
               <NavItem id="admin" icon={ShieldCheck} label="Aprovações" />
               <NavItem id="users" icon={Users} label="Usuários" />
               <NavItem id="permissions" icon={Shield} label="Permissões" />
            </>
          )}
        </nav>
        
        <div className="p-4 border-t space-y-2 bg-white shrink-0">
           <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 w-full text-red-500 hover:bg-red-50 rounded-lg"><LogOut size={20} /> Sair</button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 flex flex-col">
        <AlertBanner />
        <header className="bg-white border-b sticky top-0 z-30 px-6 py-4 flex flex-col md:flex-row justify-between items-center shadow-sm gap-4 transition-all">
          <div className="flex items-center gap-4 w-full md:w-auto">
             <button onClick={() => setSidebarOpen(true)} className="md:hidden"><Menu size={24} /></button>
             <h1 className="text-xl font-semibold text-slate-800">
               {activeTab === 'dashboard' ? 'Visão Geral' : 
                activeTab === 'assets' ? 'Patrimônio' :
                activeTab === 'maintenance' ? 'Manutenção' :
                activeTab === 'materials' ? 'Materiais' :
                activeTab === 'documents' ? 'Documentos' :
                activeTab === 'invoices' ? 'Financeiro' :
                activeTab === 'branches' ? 'Sedes' :
                activeTab === 'reports' ? 'Relatórios' : 'Rocha Nexus'}
             </h1>
          </div>
          
          {/* Branch Selector - Now Minimalist & Centered/Aligned */}
          <div className="w-full md:w-auto flex justify-center order-3 md:order-2">
             <BranchSelector 
                selectedBranchId={selectedBranchId}
                showAllBranches={showAllBranches}
                onBranchChange={setSelectedBranchId}
                onShowAllChange={setShowAllBranches}
             />
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto justify-end order-2 md:order-3">
             <div className="text-right hidden sm:block">
                <div className="text-sm font-bold text-slate-800">{user.name}</div>
                <div className="text-xs text-slate-500">{user.email}</div>
             </div>
             <div className="h-9 w-9 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold uppercase shadow-sm text-sm border-2 border-indigo-100">
                {user.name[0]}
             </div>
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && <DashboardKPIs branchId={selectedBranchId} showAll={showAllBranches} user={user} />}
          {activeTab === 'assets' && <AssetManager branchId={selectedBranchId} showAll={showAllBranches} />}
          {activeTab === 'maintenance' && <MaintenanceManager branchId={selectedBranchId} showAll={showAllBranches} />}
          {activeTab === 'materials' && <MaterialManager branchId={selectedBranchId} showAll={showAllBranches} />}
          {activeTab === 'documents' && <DocumentCenter branchId={selectedBranchId} showAll={showAllBranches} />}
          {activeTab === 'reports' && <ReportsPage />}
          {activeTab === 'audit' && <AuditLogViewer />}
          {activeTab === 'admin' && isAdmin && <UserApprovalManager currentUser={user} />}
          {activeTab === 'branches' && <BranchManagement />}
          {activeTab === 'users' && isAdmin && <UserManagement />}
          {activeTab === 'permissions' && isAdmin && <PermissionManager />}
          
          {activeTab === 'invoices' && (
            <div className="space-y-6">
               <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-800">Gestão de Notas Fiscais</h2>
                  <label className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg cursor-pointer flex items-center gap-2 shadow-sm transition transform hover:scale-105">
                     {invoiceLoading ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
                     Upload Nota Fiscal
                     <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleInvoiceUpload} disabled={invoiceLoading} />
                  </label>
               </div>
               <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                  <table className="w-full text-left text-sm text-slate-600">
                     <thead className="bg-slate-50 text-xs uppercase font-medium text-slate-500"><tr><th className="p-4">Fornecedor</th><th className="p-4">Número</th><th className="p-4">Vencimento</th><th className="p-4">Valor</th><th className="p-4">Status</th></tr></thead>
                     <tbody>
                        {invoices.map(inv => (
                           <tr key={inv.id} className="border-t hover:bg-slate-50 transition">
                              <td className="p-4 font-medium text-slate-900">{inv.supplier}</td>
                              <td className="p-4">{inv.invoice_number}</td>
                              <td className="p-4">{new Date(inv.due_date).toLocaleDateString()}</td>
                              <td className="p-4 font-bold text-emerald-600">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(inv.amount)}
                              </td>
                              <td className="p-4"><span className={`px-2 py-1 rounded text-xs font-bold uppercase ${inv.status === 'Pago' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{inv.status}</span></td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
                  {invoices.length === 0 && <div className="p-12 text-center text-slate-400">Nenhuma nota fiscal registrada.</div>}
               </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}