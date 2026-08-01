import type { AppData } from '../types';
import type { StaffAuditLogEntry, Tenant } from '../types/database';

export function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export const CURRENT_MONTH = currentMonth();

export const money = (n: number) => '₹' + Number(n).toLocaleString('en-IN');

export const initials = (name: string) =>
  (name || '')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 100);

export function formatDateTime(iso: string) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function auditSummary(entry: StaffAuditLogEntry): string {
  const meta = entry.metadata ?? {};
  const action = entry.action === 'create' ? 'Created' : entry.action === 'delete' ? 'Deleted' : 'Moved out';
  switch (entry.entity_type) {
    case 'payment':
      return `${action} payment · ${String(meta.for_month ?? '')} · ${money(Number(meta.amount ?? 0))}`;
    case 'expense':
      return `${action} expense · ${String(meta.category ?? '')} · ${money(Number(meta.amount ?? 0))}`;
    case 'tenant':
      return `${action} tenant · ${String(meta.name ?? meta.email ?? '')}`;
    default:
      return action;
  }
}

export function createHelpers(state: AppData, activeProperty: string) {
  const propName = (id: string | null | undefined) =>
    state.properties.find((p) => p.id === id)?.name || '—';
  const roomById = (id: string | null | undefined) => (id ? state.rooms.find((r) => r.id === id) : undefined);
  const propOfRoom = (roomId: string | null | undefined) => {
    const r = roomById(roomId);
    return r ? r.property_id : null;
  };
  const tenantsInRoom = (roomId: string) =>
    state.tenants.filter((t) => t.room_id === roomId && t.active);
  const activeTenants = () => state.tenants.filter((t) => t.active);
  const paidForTenant = (tenantId: string, month: string) =>
    state.payments
      .filter((p) => p.tenant_id === tenantId && p.for_month === month)
      .reduce((s, p) => s + Number(p.amount), 0);
  const rentState = (tenant: Tenant, month = CURRENT_MONTH) => {
    const paid = paidForTenant(tenant.id, month);
    const fee = Number(tenant.monthly_fee);
    if (paid >= fee) return 'paid' as const;
    if (paid > 0) return 'partial' as const;
    return 'unpaid' as const;
  };
  const roomStatus = (roomId: string) => {
    const ts = tenantsInRoom(roomId);
    if (!ts.length) return 'vacant' as const;
    const statuses = ts.map((t) => rentState(t));
    if (statuses.includes('unpaid')) return 'unpaid' as const;
    if (statuses.includes('partial')) return 'partial' as const;
    return 'paid' as const;
  };
  const inScope = (propertyId: string | null | undefined) =>
    !activeProperty || propertyId === activeProperty || !propertyId;

  return {
    propName,
    roomById,
    propOfRoom,
    tenantsInRoom,
    activeTenants,
    paidForTenant,
    rentState,
    roomStatus,
    inScope,
  };
}

export type Helpers = ReturnType<typeof createHelpers>;
