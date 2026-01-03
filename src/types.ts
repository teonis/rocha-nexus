
export enum UrgencyLevel {
  LOW = 'Baixa',
  MEDIUM = 'Média',
  HIGH = 'Alta',
  CRITICAL = 'Crítica'
}

export type UserRole = 'admin' | 'manager' | 'viewer' | 'analyst';

export type UserStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  organization_id?: string;
  role?: UserRole;
  role_id?: string;
  status?: UserStatus;
  rejection_reason?: string;
  created_at?: string;
}

export interface Branch {
  id: string;
  organization_id: string;
  name: string;
  code: string;
  city?: string;
  state?: string;
  address?: string;
  phone?: string;
  email?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UserBranchPreference {
  id: string;
  user_id: string;
  preferred_branch_id?: string;
  show_all_branches: boolean;
  created_at?: string;
}

export interface Asset {
  id: string;
  asset_number?: string;
  name: string;
  category: string;
  location: string;
  purchase_date: string;
  value: number;
  status: 'Ativo' | 'Em Manutenção' | 'Baixado';
  image_url?: string;
  user_id?: string;
  branch_id?: string;
  created_at?: string;
}

export interface MaintenanceTask {
  id: string;
  task_number?: string;
  asset_id: string;
  asset_name?: string; 
  description: string;
  scheduled_date: string;
  status: 'Pendente' | 'Em Andamento' | 'Concluído';
  priority: 'Baixa' | 'Média' | 'Alta';
  cost: number;
  completed_at?: string;
  branch_id?: string;
}

export interface Material {
  id: string;
  material_number?: string;
  name: string;
  quantity: number;
  min_threshold: number;
  unit: string;
  category: string;
  branch_id?: string;
}

export interface DocumentAnalysis {
  category: string;
  summary: string;
  urgency: UrgencyLevel;
  recommendations: string[];
  sentiment?: string;
  actionRequired: boolean;
  risks?: string[];
  opportunities?: string[];
}

export interface BizDocument {
  id: string;
  document_number?: string;
  title: string;
  content?: string;
  file_url?: string;
  upload_date: string;
  is_analyzed: boolean;
  analysis?: DocumentAnalysis; 
  type: 'Geral' | 'Nota Fiscal' | 'Contrato' | 'Outro';
  branch_id?: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  supplier: string;
  due_date: string;
  amount: number;
  status: 'Pendente' | 'Pago' | 'Cancelado';
  file_url?: string;
  items?: InvoiceItem[]; 
  risk_analysis?: string;
  branch_id?: string;
}

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  duration?: number;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_email?: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN';
  table_name: string;
  record_id?: string;
  details?: any; 
  created_at: string;
}

export interface Role {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  is_system: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Feature {
  id: string;
  organization_id: string;
  code: string;
  name: string;
  description?: string;
  module: string;
  action: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface RolePermission {
  id: string;
  role_id: string;
  feature_id: string;
  granted_at?: string;
  granted_by?: string;
}