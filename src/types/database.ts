export type PaymentMode = 'Cash' | 'UPI' | 'Bank Transfer' | 'Other';

export type ExpenseCategory =
  | 'Kitchen Supplies'
  | 'Maintenance'
  | 'Electricity'
  | 'Water'
  | 'Staff Salary'
  | 'Rent'
  | 'Other';

export type KitchenUnit = 'kg' | 'litre' | 'packet' | 'piece' | 'dozen';
export type AnnouncementCategory = 'maintenance' | 'holiday' | 'rules' | 'general';
export type MaintenanceStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type MaintenancePriority = 'low' | 'medium' | 'high' | 'urgent';
export type AuditEntityType = 'payment' | 'expense' | 'tenant';
export type AuditAction = 'create' | 'delete' | 'move_out';

export interface StaffProfile {
  id: string;
  organization_id: string;
  email: string;
  full_name: string | null;
  is_owner: boolean;
  created_at: string;
}

export interface Property {
  id: string;
  organization_id: string;
  name: string;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export interface Room {
  id: string;
  organization_id?: string;
  property_id: string;
  room_number: string;
  capacity: number;
  created_at: string;
}

export interface Tenant {
  id: string;
  organization_id: string;
  name: string;
  email: string;
  phone: string | null;
  room_id: string | null;
  monthly_fee: number;
  join_date: string;
  active: boolean;
  created_at: string;
}

export interface Payment {
  id: string;
  tenant_id: string;
  amount: number;
  date: string;
  for_month: string;
  mode: PaymentMode;
  created_at: string;
}

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  note: string | null;
  created_at: string;
}

export interface KitchenItem {
  id: string;
  name: string;
  qty: number;
  unit: KitchenUnit;
  reorder_threshold: number;
  created_at: string;
}

export interface StaffAuditLogEntry {
  id: string;
  organization_id: string;
  staff_id: string | null;
  staff_email: string;
  entity_type: AuditEntityType;
  entity_id: string;
  action: AuditAction;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Announcement {
  id: string;
  organization_id: string;
  property_id: string | null;
  title: string;
  body: string;
  category: AnnouncementCategory;
  pinned: boolean;
  published: boolean;
  expires_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MaintenanceRequest {
  id: string;
  organization_id: string;
  tenant_id: string;
  tenant_name?: string;
  room_number?: string | null;
  category: string;
  title: string;
  description: string;
  status: MaintenanceStatus;
  priority: MaintenancePriority;
  assigned_to: string | null;
  assigned_to_name?: string | null;
  staff_note: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface VisitorLogEntry {
  id: string;
  organization_id: string;
  property_id: string;
  property_name?: string;
  tenant_id: string | null;
  tenant_name?: string | null;
  room_number?: string | null;
  visitor_name: string;
  visitor_phone: string | null;
  purpose: string | null;
  id_type: string | null;
  id_number: string | null;
  entry_at: string;
  exit_at: string | null;
  logged_by: string | null;
  notes: string | null;
  created_at: string;
}
