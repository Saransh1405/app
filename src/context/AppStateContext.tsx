import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  announcementsApi,
  auditApi,
  expensesApi,
  kitchenApi,
  maintenanceApi,
  paymentsApi,
  propertiesApi,
  PROPERTY_ID_KEY,
  roomsApi,
  staffApi,
  tenantsApi,
  visitorLogApi,
} from '../lib/api';
import { parseExpenseCategory, parsePaymentMode } from '../lib/parse';
import { getItem, removeItem, setItem } from '../lib/storage';
import type { AnnouncementCategory } from '../types/database';
import type { AppData, RouteKey, SheetName, SubviewKey } from '../types';
import { createHelpers, type Helpers } from '../utils/helpers';
import { useAuth } from './AuthContext';

const emptyData: AppData = {
  properties: [],
  rooms: [],
  tenants: [],
  payments: [],
  expenses: [],
  maintenance: [],
  announcements: [],
  visitors: [],
  kitchenItems: [],
  staff: [],
  auditLog: [],
};

type SheetState = { name: SheetName; arg?: string } | null;

type AppStateValue = {
  data: AppData;
  helpers: Helpers;
  loading: boolean;
  route: RouteKey;
  subview: SubviewKey | null;
  activeProperty: string;
  roomFilter: string;
  tenantShowAll: boolean;
  paymentsFilter: string;
  maintFilter: string;
  sheet: SheetState;
  toasts: string[];
  go: (route: RouteKey) => void;
  openSub: (key: SubviewKey) => void;
  closeSub: () => void;
  setActiveProperty: (id: string) => void;
  setRoomFilter: (f: string) => void;
  setTenantsAll: (v: boolean) => void;
  setPaymentsFilter: (f: string) => void;
  setMaintFilter: (f: string) => void;
  openSheet: (name: SheetName, arg?: string) => void;
  closeSheet: () => void;
  showToast: (msg: string) => void;
  refresh: () => Promise<void>;
  updateTicketStatus: (id: string, status: string) => Promise<void>;
  submitRoom: (payload: Record<string, string>) => Promise<void>;
  submitTenant: (payload: Record<string, string>) => Promise<void>;
  submitPayment: (payload: Record<string, string>) => Promise<void>;
  submitExpense: (payload: Record<string, string>) => Promise<void>;
  submitAnnouncement: (payload: Record<string, string>) => Promise<void>;
  submitVisitor: (payload: Record<string, string>) => Promise<void>;
  submitKitchenItem: (payload: Record<string, string>) => Promise<void>;
  submitStaff: (payload: Record<string, string>) => Promise<void>;
};

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const { isStaff } = useAuth();
  const [data, setData] = useState<AppData>(emptyData);
  const [loading, setLoading] = useState(false);
  const [route, setRoute] = useState<RouteKey>('home');
  const [subview, setSubview] = useState<SubviewKey | null>(null);
  const [activeProperty, setActivePropertyState] = useState('');
  const [roomFilter, setRoomFilter] = useState('all');
  const [tenantShowAll, setTenantsAll] = useState(false);
  const [paymentsFilter, setPaymentsFilter] = useState('month');
  const [maintFilter, setMaintFilter] = useState('all');
  const [sheet, setSheet] = useState<SheetState>(null);
  const [toasts, setToasts] = useState<string[]>([]);
  const toastTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const helpers = useMemo(() => createHelpers(data, activeProperty), [data, activeProperty]);

  const showToast = useCallback((msg: string) => {
    setToasts((prev) => [...prev, msg]);
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t !== msg));
      toastTimers.current.delete(msg);
    }, 2400);
    toastTimers.current.set(msg, timer);
  }, []);

  const refresh = useCallback(async () => {
    if (!isStaff) {
      setData(emptyData);
      setLoading(false);
      return;
    }
    setLoading(true);
    const pid = activeProperty || null;
    try {
      const properties = await propertiesApi.list();
      const [
        rooms,
        tenants,
        payments,
        expenses,
        maintenance,
        announcements,
        visitors,
        kitchenItems,
        staff,
        auditLog,
      ] = await Promise.all([
        roomsApi.list(pid),
        tenantsApi.list(pid),
        paymentsApi.list(pid),
        expensesApi.list(),
        maintenanceApi.list(pid),
        announcementsApi.list(pid),
        visitorLogApi.list(pid),
        kitchenApi.listItems(),
        staffApi.list(),
        auditApi.list(50),
      ]);
      setData({
        properties,
        rooms,
        tenants,
        payments,
        expenses,
        maintenance,
        announcements,
        visitors,
        kitchenItems,
        staff,
        auditLog,
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load data');
    }
    setLoading(false);
  }, [activeProperty, isStaff, showToast]);

  useEffect(() => {
    async function loadPropertyPref() {
      const saved = await getItem(PROPERTY_ID_KEY);
      if (saved) setActivePropertyState(saved);
    }
    loadPropertyPref();
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setActiveProperty = useCallback(async (id: string) => {
    setActivePropertyState(id);
    if (id) await setItem(PROPERTY_ID_KEY, id);
    else await removeItem(PROPERTY_ID_KEY);
  }, []);

  const go = useCallback((r: RouteKey) => {
    setRoute(r);
    setSubview(null);
  }, []);
  const openSub = useCallback((key: SubviewKey) => setSubview(key), []);
  const closeSub = useCallback(() => setSubview(null), []);
  const openSheet = useCallback((name: SheetName, arg?: string) => setSheet({ name, arg }), []);
  const closeSheet = useCallback(() => setSheet(null), []);

  const updateTicketStatus = useCallback(
    async (id: string, status: string) => {
      const ticket = data.maintenance.find((m) => m.id === id);
      if (!ticket) return;
      try {
        await maintenanceApi.update(id, {
          status,
          priority: ticket.priority,
          staff_note: ticket.staff_note ?? undefined,
        });
        showToast('Ticket updated');
        await refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to update ticket');
      }
    },
    [data.maintenance, refresh, showToast],
  );

  const submitRoom = useCallback(
    async (payload: Record<string, string>) => {
      try {
        await roomsApi.create({
          property_id: payload.property_id,
          room_number: payload.room_number.trim(),
          capacity: parseInt(payload.capacity, 10),
        });
        closeSheet();
        showToast('Room added');
        await refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to add room');
      }
    },
    [closeSheet, refresh, showToast],
  );

  const submitTenant = useCallback(
    async (payload: Record<string, string>) => {
      try {
        await tenantsApi.create({
          name: payload.name.trim(),
          email: payload.email,
          password: payload.password || 'Welcome123',
          phone: payload.phone || '',
          room_id: payload.room_id,
          monthly_fee: parseFloat(payload.monthly_fee),
          join_date: payload.join_date,
        });
        closeSheet();
        showToast('Tenant added');
        await refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to add tenant');
      }
    },
    [closeSheet, refresh, showToast],
  );

  const submitPayment = useCallback(
    async (payload: Record<string, string>) => {
      try {
        await paymentsApi.create({
          tenant_id: payload.tenant_id,
          amount: parseFloat(payload.amount),
          date: payload.date,
          for_month: payload.for_month,
          mode: parsePaymentMode(payload.mode),
        });
        closeSheet();
        showToast('Payment recorded');
        await refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to record payment');
      }
    },
    [closeSheet, refresh, showToast],
  );

  const submitExpense = useCallback(
    async (payload: Record<string, string>) => {
      try {
        await expensesApi.create({
          category: parseExpenseCategory(payload.category),
          amount: parseFloat(payload.amount),
          date: payload.date,
          note: payload.note || null,
        });
        closeSheet();
        showToast('Expense added');
        await refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to add expense');
      }
    },
    [closeSheet, refresh, showToast],
  );

  const submitAnnouncement = useCallback(
    async (payload: Record<string, string>) => {
      try {
        await announcementsApi.create({
          title: payload.title,
          body: payload.body,
          category: payload.category as AnnouncementCategory,
          property_id: payload.property_id || null,
          pinned: false,
          published: true,
          expires_at: payload.expires_at || null,
        });
        closeSheet();
        showToast('Announcement published');
        await refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to publish announcement');
      }
    },
    [closeSheet, refresh, showToast],
  );

  const submitVisitor = useCallback(
    async (payload: Record<string, string>) => {
      try {
        await visitorLogApi.create({
          property_id: payload.property_id,
          visitor_name: payload.visitor_name,
          visitor_phone: payload.visitor_phone || '',
          purpose: payload.purpose || '',
        });
        closeSheet();
        showToast('Visitor logged');
        await refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to log visitor');
      }
    },
    [closeSheet, refresh, showToast],
  );

  const submitKitchenItem = useCallback(
    async (payload: Record<string, string>) => {
      try {
        await kitchenApi.createItem({
          name: payload.name.trim(),
          qty: parseFloat(payload.qty),
          unit: payload.unit as AppData['kitchenItems'][number]['unit'],
          reorder_threshold: parseFloat(payload.reorder_threshold),
        });
        closeSheet();
        showToast('Item added');
        await refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to add item');
      }
    },
    [closeSheet, refresh, showToast],
  );

  const submitStaff = useCallback(
    async (payload: Record<string, string>) => {
      try {
        await staffApi.invite(payload.email, payload.password || 'Welcome123');
        closeSheet();
        showToast('Invite sent');
        await refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to send invite');
      }
    },
    [closeSheet, refresh, showToast],
  );

  const value: AppStateValue = {
    data,
    helpers,
    loading,
    route,
    subview,
    activeProperty,
    roomFilter,
    tenantShowAll,
    paymentsFilter,
    maintFilter,
    sheet,
    toasts,
    go,
    openSub,
    closeSub,
    setActiveProperty,
    setRoomFilter,
    setTenantsAll,
    setPaymentsFilter,
    setMaintFilter,
    openSheet,
    closeSheet,
    showToast,
    refresh,
    updateTicketStatus,
    submitRoom,
    submitTenant,
    submitPayment,
    submitExpense,
    submitAnnouncement,
    submitVisitor,
    submitKitchenItem,
    submitStaff,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
