import type {
  Announcement,
  Expense,
  KitchenItem,
  MaintenanceRequest,
  Payment,
  Property,
  Room,
  StaffAuditLogEntry,
  StaffProfile,
  Tenant,
  VisitorLogEntry,
} from './database';

export type RouteKey = 'home' | 'rooms' | 'tenants' | 'payments' | 'more';
export type SubviewKey =
  | 'expenses'
  | 'maintenance'
  | 'announcements'
  | 'visitors'
  | 'kitchen'
  | 'staff'
  | 'audit';

export type SheetName =
  | 'tenant'
  | 'room'
  | 'payment'
  | 'expense'
  | 'announcement'
  | 'visitor'
  | 'kitchenItem'
  | 'staff'
  | 'tenantDetail'
  | 'roomDetail';

export interface AppData {
  properties: Property[];
  rooms: Room[];
  tenants: Tenant[];
  payments: Payment[];
  expenses: Expense[];
  maintenance: MaintenanceRequest[];
  announcements: Announcement[];
  visitors: VisitorLogEntry[];
  kitchenItems: KitchenItem[];
  staff: StaffProfile[];
  auditLog: StaffAuditLogEntry[];
}
