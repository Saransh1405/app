import { API_URL } from './config';
import { getItem, removeItem, setItem } from './storage';
import type {
  Announcement,
  Expense,
  ExpenseCategory,
  KitchenItem,
  KitchenUnit,
  MaintenanceRequest,
  Payment,
  PaymentMode,
  Property,
  Room,
  StaffAuditLogEntry,
  StaffProfile,
  Tenant,
  VisitorLogEntry,
} from '../types/database';

export const STAFF_TOKEN_KEY = 'nivas_staff_token';
export const STAFF_REFRESH_TOKEN_KEY = 'nivas_staff_refresh_token';
export const ORG_ID_KEY = 'nivas_organization_id';
export const PROPERTY_ID_KEY = 'nivas_property_id';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public details?: Array<Record<string, string>>,
  ) {
    super(message);
  }
}

export type OrgChoice = { organization_id: string; name: string };

export function orgChoicesFromError(error: unknown): OrgChoice[] | null {
  if (!(error instanceof ApiError) || error.code !== 'MULTIPLE_ORGANIZATIONS' || !error.details) {
    return null;
  }
  const choices = error.details
    .filter((d) => d.organization_id && d.name)
    .map((d) => ({ organization_id: d.organization_id, name: d.name }));
  return choices.length > 0 ? choices : null;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token: string;
}

export interface StaffUser {
  id: string;
  organization_id: string;
  email: string;
  full_name?: string | null;
  is_owner: boolean;
}

type AuthMode = 'staff' | 'none';

const REQUEST_TIMEOUT_MS = 15000;

async function fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError(
        'Request timed out. Is the backend running? Check EXPO_PUBLIC_API_URL in .env.',
        0,
        'TIMEOUT',
      );
    }
    throw new ApiError(
      err instanceof Error ? err.message : 'Network request failed',
      0,
      'NETWORK_ERROR',
    );
  } finally {
    clearTimeout(timer);
  }
}

async function storeTokenPair(pair: TokenPair) {
  const access = pair.access_token || pair.token;
  await setItem(STAFF_TOKEN_KEY, access);
  await setItem(STAFF_REFRESH_TOKEN_KEY, pair.refresh_token);
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = await getItem(STAFF_REFRESH_TOKEN_KEY);
  if (!refreshToken) return false;

  const res = await fetchWithTimeout(`${API_URL}/auth/staff/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!res.ok) return false;

  const pair = (await res.json()) as TokenPair;
  await storeTokenPair(pair);
  return true;
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: AuthMode; retried?: boolean } = {},
): Promise<T> {
  const { auth = 'staff', retried = false, ...init } = options;
  const headers = new Headers(init.headers);

  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth === 'staff') {
    const token = await getItem(STAFF_TOKEN_KEY);
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetchWithTimeout(`${API_URL}${path}`, { ...init, headers });

  if (res.status === 401 && auth !== 'none' && !retried) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return request<T>(path, { ...options, retried: true });
    }
  }

  if (!res.ok) {
    let message = res.statusText;
    let code: string | undefined;
    let details: Array<Record<string, string>> | undefined;
    try {
      const body = await res.json();
      message = body.error?.message ?? body.message ?? message;
      code = body.error?.code;
      details = body.error?.details;
    } catch {
      // ignore
    }
    throw new ApiError(message, res.status, code, details);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function withPropertyQuery(path: string, propertyId?: string | null): string {
  if (!propertyId) return path;
  const sep = path.includes('?') ? '&' : '?';
  return `${path}${sep}property_id=${encodeURIComponent(propertyId)}`;
}

export const authApi = {
  staffLogin: async (email: string, password: string, organizationId?: string) => {
    const res = await request<TokenPair & { user: StaffUser }>('/auth/staff/login', {
      method: 'POST',
      auth: 'none',
      body: JSON.stringify({
        email,
        password,
        ...(organizationId ? { organization_id: organizationId } : {}),
      }),
    });
    await storeTokenPair(res);
    return { user: res.user };
  },

  staffMe: () => request<StaffUser>('/auth/staff/me'),

  staffLogout: async () => {
    const refreshToken = await getItem(STAFF_REFRESH_TOKEN_KEY);
    await removeItem(STAFF_TOKEN_KEY);
    await removeItem(STAFF_REFRESH_TOKEN_KEY);
    if (!refreshToken) return;
    await request<void>('/auth/staff/logout', {
      method: 'POST',
      auth: 'none',
      body: JSON.stringify({ refresh_token: refreshToken }),
    }).catch(() => undefined);
  },
};

export const propertiesApi = {
  list: () => request<Property[]>('/properties'),
};

export const roomsApi = {
  list: (propertyId?: string | null) => request<Room[]>(withPropertyQuery('/rooms', propertyId)),
  create: (data: { property_id: string; room_number: string; capacity: number }) =>
    request<Room>('/rooms', { method: 'POST', body: JSON.stringify(data) }),
};

export const tenantsApi = {
  list: (propertyId?: string | null) => request<Tenant[]>(withPropertyQuery('/tenants', propertyId)),
  create: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    room_id: string;
    monthly_fee: number;
    join_date: string;
  }) => request<Tenant>('/tenants', { method: 'POST', body: JSON.stringify(data) }),
};

export const paymentsApi = {
  list: (propertyId?: string | null) => request<Payment[]>(withPropertyQuery('/payments', propertyId)),
  create: (data: {
    tenant_id: string;
    amount: number;
    date: string;
    for_month: string;
    mode: PaymentMode;
  }) => request<Payment>('/payments', { method: 'POST', body: JSON.stringify(data) }),
};

export const expensesApi = {
  list: () => request<Expense[]>('/expenses'),
  create: (data: {
    category: ExpenseCategory;
    amount: number;
    date: string;
    note?: string | null;
  }) => request<Expense>('/expenses', { method: 'POST', body: JSON.stringify(data) }),
};

export const announcementsApi = {
  list: (propertyId?: string | null) =>
    request<Announcement[]>(withPropertyQuery('/announcements', propertyId)),
  create: (data: {
    title: string;
    body: string;
    category: string;
    property_id?: string | null;
    pinned?: boolean;
    published?: boolean;
    expires_at?: string | null;
  }) => request<Announcement>('/announcements', { method: 'POST', body: JSON.stringify(data) }),
};

export const maintenanceApi = {
  list: (propertyId?: string | null, status?: string) => {
    let path = withPropertyQuery('/maintenance-requests', propertyId);
    if (status) path += `${path.includes('?') ? '&' : '?'}status=${status}`;
    return request<MaintenanceRequest[]>(path);
  },
  update: (id: string, data: { status: string; priority?: string; staff_note?: string }) =>
    request<MaintenanceRequest>(`/maintenance-requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};

export const visitorLogApi = {
  list: (propertyId?: string | null, limit = 50) => {
    const base = withPropertyQuery('/visitor-log', propertyId);
    const sep = base.includes('?') ? '&' : '?';
    return request<VisitorLogEntry[]>(`${base}${sep}limit=${limit}`);
  },
  create: (data: {
    property_id: string;
    visitor_name: string;
    visitor_phone?: string;
    purpose?: string;
  }) => request<VisitorLogEntry>('/visitor-log', { method: 'POST', body: JSON.stringify(data) }),
};

export const kitchenApi = {
  listItems: () => request<KitchenItem[]>('/kitchen/items'),
  createItem: (data: {
    name: string;
    qty: number;
    unit: KitchenUnit;
    reorder_threshold: number;
  }) => request<KitchenItem>('/kitchen/items', { method: 'POST', body: JSON.stringify(data) }),
};

export const staffApi = {
  list: () => request<StaffProfile[]>('/staff'),
  invite: (email: string, password: string) =>
    request<StaffProfile>('/staff/invite', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};

export const auditApi = {
  list: (limit = 50) => request<StaffAuditLogEntry[]>(`/audit-log?limit=${limit}`),
};
