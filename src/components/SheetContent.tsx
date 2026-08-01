import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Pill } from './Pill';
import { colors, statusColors } from '../theme/colors';
import { fonts } from '../theme/typography';
import type { SheetName } from '../types';
import { useAppState } from '../context/AppStateContext';
import { CURRENT_MONTH, initials, money } from '../utils/helpers';

type Props = { name: SheetName; arg?: string };

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

function Input(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput {...props} style={[styles.input, props.style]} placeholderTextColor={colors.inkFaint} />;
}

function BtnRow({ onCancel, submitLabel }: { onCancel: () => void; submitLabel: string }) {
  return (
    <View style={styles.actions}>
      <Pressable style={styles.ghostBtn} onPress={onCancel}>
        <Text style={styles.ghostText}>Cancel</Text>
      </Pressable>
      <Pressable style={styles.primaryBtn} onPress={() => {}}>
        <Text style={styles.primaryText}>{submitLabel}</Text>
      </Pressable>
    </View>
  );
}

export function SheetContent({ name, arg }: Props) {
  const {
    data,
    helpers,
    closeSheet,
    openSheet,
    submitRoom,
    submitTenant,
    submitPayment,
    submitExpense,
    submitAnnouncement,
    submitVisitor,
    submitKitchenItem,
    submitStaff,
  } = useAppState();

  const [form, setForm] = useState<Record<string, string>>({
    property_id: data.properties[0]?.id ?? '',
    room_id: data.rooms[0]?.id ?? '',
    tenant_id: arg ?? data.tenants.find((t) => t.active)?.id ?? '',
    mode: 'UPI',
    category: 'Kitchen Supplies',
    unit: 'kg',
    join_date: new Date().toISOString().slice(0, 10),
    date: new Date().toISOString().slice(0, 10),
    for_month: CURRENT_MONTH,
    capacity: '1',
    password: 'Welcome123',
  });

  const set = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (handler: (payload: Record<string, string>) => Promise<void>) => {
    await handler(form);
  };

  if (name === 'roomDetail' && arg) {
    const room = helpers.roomById(arg);
    if (!room) return null;
    const tenants = helpers.tenantsInRoom(room.id);
    const st = helpers.roomStatus(room.id);
    return (
      <View>
        <View style={styles.sheetHead}>
          <Text style={styles.sheetTitle}>Room {room.room_number}</Text>
          <Pill status={st} />
        </View>
        <Text style={styles.sheetSub}>
          {helpers.propName(room.property_id)} · {room.capacity} bed{room.capacity > 1 ? 's' : ''}
        </Text>
        {tenants.length ? (
          tenants.map((t) => (
            <View key={t.id} style={styles.kv}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{t.name}</Text>
                <Text style={styles.rowSub}>
                  {helpers.rentState(t) === 'paid'
                    ? 'Rent paid'
                    : helpers.rentState(t) === 'partial'
                      ? 'Partially paid'
                      : 'Rent pending'}
                </Text>
              </View>
              <Text style={styles.kvValue}>{money(t.monthly_fee)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyInline}>No tenants — this room is vacant.</Text>
        )}
        <View style={styles.actions}>
          <Pressable style={styles.ghostBtn} onPress={closeSheet}>
            <Text style={styles.ghostText}>Close</Text>
          </Pressable>
          <Pressable style={styles.primaryBtn} onPress={() => openSheet('tenant')}>
            <Text style={styles.primaryText}>Add tenant here</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (name === 'tenantDetail' && arg) {
    const tenant = data.tenants.find((t) => t.id === arg);
    if (!tenant) return null;
    const room = helpers.roomById(tenant.room_id);
    const st = helpers.rentState(tenant);
    const sc = statusColors(st);
    const history = data.payments
      .filter((p) => p.tenant_id === tenant.id)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);

    return (
      <View>
        <View style={styles.sheetHead}>
          <View style={[styles.avatarLg, { backgroundColor: sc.bg }]}>
            <Text style={[styles.avatarLgText, { color: sc.fg }]}>{initials(tenant.name)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sheetTitle}>{tenant.name}</Text>
            <Text style={styles.sheetSubInline}>
              {room?.room_number ?? 'Unassigned'} · {money(tenant.monthly_fee)}/mo
            </Text>
          </View>
        </View>
        {[
          ['Phone', tenant.phone],
          ['Email', tenant.email],
          ['Joined', tenant.join_date],
        ].map(([k, v]) => (
          <View key={k} style={styles.kv}>
            <Text style={styles.kvKey}>{k}</Text>
            <Text style={[styles.kvValue, k !== 'Phone' && styles.kvPlain]}>{v}</Text>
          </View>
        ))}
        <View style={styles.kv}>
          <Text style={styles.kvKey}>This month</Text>
          <Pill status={st} />
        </View>
        <Text style={styles.groupLabel}>Recent payments</Text>
        {history.length ? (
          history.map((p) => (
            <View key={p.id} style={styles.kv}>
              <Text style={styles.kvKey}>
                {p.date} · {p.mode}
              </Text>
              <Text style={styles.kvValue}>{money(p.amount)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyInline}>No payments yet.</Text>
        )}
        <View style={styles.actions}>
          <Pressable style={styles.ghostBtn} onPress={closeSheet}>
            <Text style={styles.ghostText}>Close</Text>
          </Pressable>
          <Pressable style={styles.primaryBtn} onPress={() => openSheet('payment', tenant.id)}>
            <Text style={styles.primaryText}>Record payment</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const forms: Partial<Record<SheetName, { title: string; sub: string; submit: string; onSubmit: () => void; body: React.ReactNode }>> = {
    room: {
      title: 'Add room',
      sub: 'Create a new room under a property.',
      submit: 'Add room',
      onSubmit: () => handleSubmit(submitRoom),
      body: (
        <>
          <Field label="Property">
            <View style={styles.selectWrap}>
              {data.properties.map((p) => (
                <Pressable
                  key={p.id}
                  style={[styles.selectOpt, form.property_id === p.id && styles.selectOptActive]}
                  onPress={() => set('property_id', p.id)}
                >
                  <Text style={[styles.selectText, form.property_id === p.id && styles.selectTextActive]}>{p.name}</Text>
                </Pressable>
              ))}
            </View>
          </Field>
          <View style={styles.fieldRow}>
            <Field label="Room number">
              <Input value={form.room_number ?? ''} onChangeText={(v) => set('room_number', v)} placeholder="e.g. A301" />
            </Field>
            <Field label="Capacity">
              <Input value={form.capacity} onChangeText={(v) => set('capacity', v)} keyboardType="number-pad" />
            </Field>
          </View>
        </>
      ),
    },
    tenant: {
      title: 'Add tenant',
      sub: 'Assign a tenant to a vacant bed.',
      submit: 'Add tenant',
      onSubmit: () => handleSubmit(submitTenant),
      body: (
        <>
          <Field label="Full name">
            <Input value={form.name ?? ''} onChangeText={(v) => set('name', v)} />
          </Field>
          <View style={styles.fieldRow}>
            <Field label="Email">
              <Input value={form.email ?? ''} onChangeText={(v) => set('email', v)} keyboardType="email-address" autoCapitalize="none" />
            </Field>
            <Field label="Phone">
              <Input value={form.phone ?? ''} onChangeText={(v) => set('phone', v)} keyboardType="phone-pad" />
            </Field>
          </View>
          <Field label="Room">
            <View style={styles.selectWrap}>
              {data.rooms.map((r) => (
                <Pressable
                  key={r.id}
                  style={[styles.selectOpt, form.room_id === r.id && styles.selectOptActive]}
                  onPress={() => set('room_id', r.id)}
                >
                  <Text style={[styles.selectText, form.room_id === r.id && styles.selectTextActive]}>
                    {r.room_number} · {helpers.propName(r.property_id)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Field>
          <View style={styles.fieldRow}>
            <Field label="Monthly fee">
              <Input value={form.monthly_fee ?? ''} onChangeText={(v) => set('monthly_fee', v)} keyboardType="numeric" />
            </Field>
            <Field label="Join date">
              <Input value={form.join_date} onChangeText={(v) => set('join_date', v)} placeholder="YYYY-MM-DD" />
            </Field>
          </View>
          <Field label="Temporary password">
            <Input value={form.password} onChangeText={(v) => set('password', v)} autoCapitalize="none" />
          </Field>
        </>
      ),
    },
    payment: {
      title: 'Record payment',
      sub: 'Log a rent payment for a tenant.',
      submit: 'Save payment',
      onSubmit: () => handleSubmit(submitPayment),
      body: (
        <>
          <Field label="Tenant">
            <View style={styles.selectWrap}>
              {data.tenants.filter((t) => t.active).map((t) => (
                <Pressable
                  key={t.id}
                  style={[styles.selectOpt, form.tenant_id === t.id && styles.selectOptActive]}
                  onPress={() => set('tenant_id', t.id)}
                >
                  <Text style={[styles.selectText, form.tenant_id === t.id && styles.selectTextActive]}>
                    {t.name} · {helpers.roomById(t.room_id)?.room_number ?? '—'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Field>
          <View style={styles.fieldRow}>
            <Field label="Amount">
              <Input value={form.amount ?? ''} onChangeText={(v) => set('amount', v)} keyboardType="numeric" />
            </Field>
            <Field label="Mode">
              <View style={styles.selectWrap}>
                {['UPI', 'Cash', 'Bank Transfer'].map((m) => (
                  <Pressable key={m} style={[styles.selectOpt, form.mode === m && styles.selectOptActive]} onPress={() => set('mode', m)}>
                    <Text style={[styles.selectText, form.mode === m && styles.selectTextActive]}>{m}</Text>
                  </Pressable>
                ))}
              </View>
            </Field>
          </View>
          <View style={styles.fieldRow}>
            <Field label="Date">
              <Input value={form.date} onChangeText={(v) => set('date', v)} />
            </Field>
            <Field label="For month">
              <Input value={form.for_month} onChangeText={(v) => set('for_month', v)} />
            </Field>
          </View>
        </>
      ),
    },
    expense: {
      title: 'Log expense',
      sub: 'Record a running cost.',
      submit: 'Save expense',
      onSubmit: () => handleSubmit(submitExpense),
      body: (
        <>
          <View style={styles.fieldRow}>
            <Field label="Category">
              <View style={styles.selectWrap}>
                {['Kitchen Supplies', 'Electricity', 'Maintenance', 'Staff Salary', 'Other'].map((c) => (
                  <Pressable key={c} style={[styles.selectOpt, form.category === c && styles.selectOptActive]} onPress={() => set('category', c)}>
                    <Text style={[styles.selectText, form.category === c && styles.selectTextActive]}>{c}</Text>
                  </Pressable>
                ))}
              </View>
            </Field>
            <Field label="Amount">
              <Input value={form.amount ?? ''} onChangeText={(v) => set('amount', v)} keyboardType="numeric" />
            </Field>
          </View>
          <Field label="Date">
            <Input value={form.date} onChangeText={(v) => set('date', v)} />
          </Field>
          <Field label="Note">
            <Input value={form.note ?? ''} onChangeText={(v) => set('note', v)} placeholder="Optional" />
          </Field>
        </>
      ),
    },
    announcement: {
      title: 'New announcement',
      sub: 'Publish a notice to tenants.',
      submit: 'Publish',
      onSubmit: () => handleSubmit(submitAnnouncement),
      body: (
        <>
          <Field label="Title">
            <Input value={form.title ?? ''} onChangeText={(v) => set('title', v)} />
          </Field>
          <Field label="Message">
            <Input value={form.body ?? ''} onChangeText={(v) => set('body', v)} multiline style={styles.textarea} />
          </Field>
          <Field label="Expires on">
            <Input value={form.expires_at ?? ''} onChangeText={(v) => set('expires_at', v)} placeholder="YYYY-MM-DD" />
          </Field>
        </>
      ),
    },
    visitor: {
      title: 'Log visitor',
      sub: 'Entry will be timestamped now.',
      submit: 'Log entry',
      onSubmit: () => handleSubmit(submitVisitor),
      body: (
        <>
          <Field label="Property">
            <View style={styles.selectWrap}>
              {data.properties.map((p) => (
                <Pressable key={p.id} style={[styles.selectOpt, form.property_id === p.id && styles.selectOptActive]} onPress={() => set('property_id', p.id)}>
                  <Text style={[styles.selectText, form.property_id === p.id && styles.selectTextActive]}>{p.name}</Text>
                </Pressable>
              ))}
            </View>
          </Field>
          <Field label="Visitor name">
            <Input value={form.visitor_name ?? ''} onChangeText={(v) => set('visitor_name', v)} />
          </Field>
          <Field label="Purpose">
            <Input value={form.purpose ?? ''} onChangeText={(v) => set('purpose', v)} placeholder="e.g. Delivery" />
          </Field>
        </>
      ),
    },
    kitchenItem: {
      title: 'Add kitchen item',
      sub: 'Item names must be unique.',
      submit: 'Add item',
      onSubmit: () => handleSubmit(submitKitchenItem),
      body: (
        <>
          <Field label="Item name">
            <Input value={form.name ?? ''} onChangeText={(v) => set('name', v)} />
          </Field>
          <View style={styles.fieldRow}>
            <Field label="Starting qty">
              <Input value={form.qty ?? ''} onChangeText={(v) => set('qty', v)} keyboardType="numeric" />
            </Field>
            <Field label="Unit">
              <View style={styles.selectWrap}>
                {['kg', 'litre', 'packet', 'piece', 'dozen'].map((u) => (
                  <Pressable key={u} style={[styles.selectOpt, form.unit === u && styles.selectOptActive]} onPress={() => set('unit', u)}>
                    <Text style={[styles.selectText, form.unit === u && styles.selectTextActive]}>{u}</Text>
                  </Pressable>
                ))}
              </View>
            </Field>
          </View>
          <Field label="Reorder threshold">
            <Input value={form.reorder_threshold ?? ''} onChangeText={(v) => set('reorder_threshold', v)} keyboardType="numeric" />
          </Field>
        </>
      ),
    },
    staff: {
      title: 'Invite staff',
      sub: 'Sends an invite email with a temporary password.',
      submit: 'Send invite',
      onSubmit: () => handleSubmit(submitStaff),
      body: (
        <>
          <Field label="Email">
            <Input value={form.email ?? ''} onChangeText={(v) => set('email', v)} keyboardType="email-address" autoCapitalize="none" />
          </Field>
          <Field label="Temporary password">
            <Input value={form.password} onChangeText={(v) => set('password', v)} autoCapitalize="none" />
          </Field>
        </>
      ),
    },
  };

  const cfg = forms[name];
  if (!cfg) return null;

  return (
    <View>
      <Text style={styles.sheetTitle}>{cfg.title}</Text>
      <Text style={styles.sheetSub}>{cfg.sub}</Text>
      {cfg.body}
      <View style={styles.actions}>
        <Pressable style={styles.ghostBtn} onPress={closeSheet}>
          <Text style={styles.ghostText}>Cancel</Text>
        </Pressable>
        <Pressable style={styles.primaryBtn} onPress={cfg.onSubmit}>
          <Text style={styles.primaryText}>{cfg.submit}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheetTitle: {
    fontFamily: fonts.fraunces,
    fontSize: 19,
    color: colors.ink,
    marginBottom: 4,
  },
  sheetSub: {
    fontFamily: fonts.inter,
    fontSize: 12.3,
    color: colors.inkFaint,
    marginBottom: 16,
    lineHeight: 18,
  },
  sheetSubInline: {
    fontFamily: fonts.inter,
    fontSize: 12.3,
    color: colors.inkFaint,
    marginTop: 2,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginBottom: 16,
  },
  field: { marginBottom: 13 },
  fieldRow: { flexDirection: 'row', gap: 10 },
  fieldLabel: {
    fontFamily: fonts.interSemiBold,
    fontSize: 11.6,
    color: colors.inkSoft,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontFamily: fonts.inter,
    fontSize: 13.5,
    color: colors.ink,
  },
  textarea: { minHeight: 64, textAlignVertical: 'top' },
  selectWrap: { gap: 6 },
  selectOpt: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  selectOptActive: {
    borderColor: colors.forest,
    backgroundColor: colors.paidTint,
  },
  selectText: {
    fontFamily: fonts.inter,
    fontSize: 13,
    color: colors.inkSoft,
  },
  selectTextActive: {
    color: colors.forest,
    fontFamily: fonts.interSemiBold,
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 20 },
  primaryBtn: {
    flex: 1,
    backgroundColor: colors.forest,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryText: {
    fontFamily: fonts.interBold,
    fontSize: 13.8,
    color: colors.white,
  },
  ghostBtn: {
    flex: 1,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  ghostText: {
    fontFamily: fonts.interBold,
    fontSize: 13.8,
    color: colors.ink,
  },
  kv: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  kvKey: {
    fontFamily: fonts.inter,
    fontSize: 12.8,
    color: colors.inkSoft,
  },
  kvValue: {
    fontFamily: fonts.mono,
    fontSize: 12.8,
    color: colors.ink,
  },
  kvPlain: {
    fontFamily: fonts.interSemiBold,
  },
  rowTitle: {
    fontFamily: fonts.interSemiBold,
    fontSize: 13.4,
    color: colors.ink,
  },
  rowSub: {
    fontFamily: fonts.inter,
    fontSize: 11.3,
    color: colors.inkFaint,
    marginTop: 2,
  },
  groupLabel: {
    fontFamily: fonts.interBold,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.66,
    color: colors.inkFaint,
    marginTop: 12,
    marginBottom: 4,
  },
  emptyInline: {
    textAlign: 'center',
    color: colors.inkFaint,
    fontSize: 12.5,
    paddingVertical: 16,
    fontFamily: fonts.inter,
  },
  avatarLg: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLgText: {
    fontFamily: fonts.frauncesBold,
    fontSize: 18,
  },
});
