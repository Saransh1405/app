import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChipRow } from '../components/ChipRow';
import { ListCard } from '../components/ListCard';
import { Pill } from '../components/Pill';
import { SummaryCard } from '../components/SummaryCard';
import { Icon, IconName } from '../icons/Icon';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import type { SubviewKey } from '../types';
import { useAppState } from '../context/AppStateContext';
import { auditSummary, formatDateTime, initials, money } from '../utils/helpers';
import { staffDisplayName } from '../lib/parse';

function MoreMenu() {
  const { data, openSub } = useAppState();
  const items: { key: SubviewKey; label: string; icon: IconName; sub: string; count?: number }[] = [
    { key: 'expenses', label: 'Expenses', icon: 'receipt', sub: 'Track running costs' },
    { key: 'maintenance', label: 'Maintenance', icon: 'wrench', sub: 'Tickets & repairs', count: data.maintenance.filter((m) => m.status === 'open').length },
    { key: 'announcements', label: 'Announcements', icon: 'megaphone', sub: 'Notices to tenants' },
    { key: 'visitors', label: 'Visitor Log', icon: 'clipboard', sub: 'Entries & exits' },
    { key: 'kitchen', label: 'Kitchen Stock', icon: 'box', sub: 'Inventory levels' },
    { key: 'staff', label: 'Staff', icon: 'shield', sub: 'Team & access' },
    { key: 'audit', label: 'Audit Log', icon: 'clock', sub: 'Activity history' },
  ];

  return (
    <ListCard>
      {items.map((it) => (
        <Pressable key={it.key} style={styles.moreRow} onPress={() => openSub(it.key)}>
          <View style={styles.moreIcon}>
            <Icon name={it.icon} size={17} color={colors.inkSoft} />
          </View>
          <View style={styles.mid}>
            <Text style={styles.name}>{it.label}</Text>
            <Text style={styles.sub}>{it.sub}</Text>
          </View>
          {it.count ? (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{it.count}</Text>
            </View>
          ) : null}
          <Icon name="chevronright" size={16} color={colors.inkFaint} />
        </Pressable>
      ))}
    </ListCard>
  );
}

function ExpensesSub() {
  const { data } = useAppState();
  const list = data.expenses.slice().sort((a, b) => b.date.localeCompare(a.date));
  const total = list.reduce((s, e) => s + e.amount, 0);

  return (
    <View>
      <SummaryCard label="This month" value={money(total)} sub={`${list.length} entries`} />
      <ListCard>
        {list.map((e) => (
          <View key={e.id} style={styles.row}>
            <View style={[styles.icon, styles.expenseIcon]}>
              <Icon name="receipt" size={16} color={colors.unpaid} />
            </View>
            <View style={styles.mid}>
              <Text style={styles.name}>{e.category}</Text>
              <Text style={styles.sub}>{e.note || ''} · {e.date}</Text>
            </View>
            <Text style={styles.amt}>{money(e.amount)}</Text>
          </View>
        ))}
      </ListCard>
    </View>
  );
}

function MaintenanceSub() {
  const { data, maintFilter, setMaintFilter, updateTicketStatus } = useAppState();
  const chips = ['all', 'open', 'in_progress', 'resolved'].map((c) => ({ key: c, label: c.replace('_', ' ') }));
  let list = data.maintenance;
  if (maintFilter !== 'all') list = list.filter((m) => m.status === maintFilter);

  return (
    <View>
      <ChipRow options={chips} active={maintFilter} onSelect={setMaintFilter} />
      <ListCard>
        {list.length ? (
          list.map((m) => (
            <View key={m.id} style={styles.ticketRow}>
              <View style={styles.ticketTop}>
                <Text style={[styles.name, { flex: 1 }]}>{m.title}</Text>
                <View
                  style={[
                    styles.prio,
                    m.priority === 'urgent'
                      ? styles.prioUrgent
                      : m.priority === 'medium'
                        ? styles.prioMedium
                        : styles.prioLow,
                  ]}
                >
                  <Text style={[styles.prioText, { color: m.priority === 'urgent' ? colors.unpaid : m.priority === 'medium' ? colors.partial : colors.inkSoft }]}>
                    {m.priority}
                  </Text>
                </View>
              </View>
              <Text style={styles.sub}>
                {m.room_number ?? '—'} · {m.tenant_name ?? '—'} · {formatDateTime(m.created_at)}
              </Text>
              <View style={styles.ticketBottom}>
                <Pill status={m.status} />
                <View style={styles.statusPicker}>
                  {(['open', 'in_progress', 'resolved'] as const).map((s) => (
                    <Pressable
                      key={s}
                      style={[styles.statusOpt, m.status === s && styles.statusOptActive]}
                      onPress={() => updateTicketStatus(m.id, s)}
                    >
                      <Text style={[styles.statusOptText, m.status === s && styles.statusOptTextActive]}>
                        {s.replace('_', ' ')}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.empty}>No tickets.</Text>
        )}
      </ListCard>
    </View>
  );
}

function AnnouncementsSub() {
  const { data, helpers } = useAppState();
  return (
    <ListCard>
      {data.announcements.map((a) => (
        <View key={a.id} style={styles.announce}>
          <View style={styles.ticketTop}>
            <Text style={[styles.name, { flex: 1 }]}>{a.pinned ? '📌 ' : ''}{a.title}</Text>
            <Pill status={a.category === 'maintenance' ? 'partial' : 'vacant'} label={a.category} />
          </View>
          <Text style={styles.body}>{a.body}</Text>
          <Text style={styles.sub}>
            {a.property_id ? helpers.propName(a.property_id) : 'All properties'} · expires {a.expires_at || '—'}
          </Text>
        </View>
      ))}
    </ListCard>
  );
}

function VisitorsSub() {
  const { data, helpers } = useAppState();
  return (
    <ListCard>
      {data.visitors.length ? (
        data.visitors.map((v) => (
          <View key={v.id} style={styles.row}>
            <View style={styles.icon}>
              <Icon name="clipboard" size={16} color={colors.paid} />
            </View>
            <View style={styles.mid}>
              <Text style={styles.name}>{v.visitor_name}</Text>
              <Text style={styles.sub}>{v.purpose || 'Visit'} · {helpers.propName(v.property_id)}</Text>
            </View>
            <Text style={styles.smallAmt}>
              {v.exit_at ? `Exited ${formatDateTime(v.exit_at)}` : `In · ${formatDateTime(v.entry_at)}`}
            </Text>
          </View>
        ))
      ) : (
        <Text style={styles.empty}>No visitors logged.</Text>
      )}
    </ListCard>
  );
}

function KitchenSub() {
  const { data } = useAppState();
  return (
    <ListCard>
      {data.kitchenItems.map((k) => {
        const low = k.qty <= k.reorder_threshold;
        return (
          <View key={k.id} style={styles.row}>
            <View style={[styles.icon, low && styles.expenseIcon]}>
              <Icon name="box" size={16} color={low ? colors.unpaid : colors.paid} />
            </View>
            <View style={styles.mid}>
              <Text style={styles.name}>{k.name}</Text>
              <Text style={styles.sub}>{low ? 'Below reorder level' : 'In stock'}</Text>
            </View>
            <Text style={styles.amt}>{k.qty} {k.unit}</Text>
          </View>
        );
      })}
    </ListCard>
  );
}

function StaffSub() {
  const { data } = useAppState();
  return (
    <ListCard>
      {data.staff.map((s) => {
        const name = staffDisplayName(s.full_name, s.email);
        return (
          <View key={s.id} style={styles.row}>
            <View style={[styles.avatar, { backgroundColor: s.is_owner ? colors.brassTint : colors.vacantTint }]}>
              <Text style={[styles.avatarText, { color: s.is_owner ? colors.brassDeep : colors.inkSoft }]}>
                {initials(name)}
              </Text>
            </View>
            <View style={styles.mid}>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.sub}>{s.email}</Text>
            </View>
            <Pill status={s.is_owner ? 'owner' : 'staff'} />
          </View>
        );
      })}
    </ListCard>
  );
}

function AuditSub() {
  const { data } = useAppState();
  return (
    <ListCard>
      {data.auditLog.map((a) => (
        <View key={a.id} style={styles.auditRow}>
          <View style={styles.auditDot} />
          <View style={styles.mid}>
            <Text style={styles.name}>{auditSummary(a)}</Text>
            <Text style={styles.sub}>{a.staff_email} · {formatDateTime(a.created_at)}</Text>
          </View>
        </View>
      ))}
    </ListCard>
  );
}

const SUBVIEWS: Record<SubviewKey, () => React.JSX.Element> = {
  expenses: ExpensesSub,
  maintenance: MaintenanceSub,
  announcements: AnnouncementsSub,
  visitors: VisitorsSub,
  kitchen: KitchenSub,
  staff: StaffSub,
  audit: AuditSub,
};

export function MoreScreen() {
  const { subview } = useAppState();
  if (subview) {
    const Subview = SUBVIEWS[subview];
    return <Subview />;
  }
  return <MoreMenu />;
}

const styles = StyleSheet.create({
  moreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  moreIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: { flex: 1, minWidth: 0 },
  name: {
    fontFamily: fonts.interSemiBold,
    fontSize: 13.4,
    color: colors.ink,
  },
  sub: {
    fontFamily: fonts.inter,
    fontSize: 11.3,
    color: colors.inkFaint,
    marginTop: 2,
  },
  countBadge: {
    backgroundColor: colors.unpaidTint,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
    marginRight: 2,
  },
  countText: {
    fontFamily: fonts.interBold,
    fontSize: 10.5,
    color: colors.unpaid,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.paidTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseIcon: { backgroundColor: colors.unpaidTint },
  amt: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.ink,
  },
  smallAmt: {
    fontFamily: fonts.interSemiBold,
    fontSize: 10.8,
    color: colors.inkFaint,
  },
  ticketRow: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  ticketTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 5,
  },
  prio: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  prio_urgent: { backgroundColor: colors.unpaidTint },
  prio_medium: { backgroundColor: colors.partialTint },
  prio_low: { backgroundColor: colors.vacantTint },
  prioUrgent: { backgroundColor: colors.unpaidTint },
  prioMedium: { backgroundColor: colors.partialTint },
  prioLow: { backgroundColor: colors.vacantTint },
  prioText: {
    fontFamily: fonts.interBold,
    fontSize: 9,
    textTransform: 'uppercase',
  },
  ticketBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 9,
    gap: 8,
  },
  statusPicker: { flexDirection: 'row', gap: 4, flex: 1, justifyContent: 'flex-end', flexWrap: 'wrap' },
  statusOpt: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  statusOptActive: {
    borderColor: colors.forest,
    backgroundColor: colors.paidTint,
  },
  statusOptText: {
    fontFamily: fonts.inter,
    fontSize: 11.3,
    color: colors.ink,
    textTransform: 'capitalize',
  },
  statusOptTextActive: {
    fontFamily: fonts.interSemiBold,
    color: colors.forest,
  },
  announce: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  body: {
    fontFamily: fonts.inter,
    fontSize: 12.3,
    color: colors.inkSoft,
    marginVertical: 6,
    lineHeight: 18,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.frauncesBold,
    fontSize: 13.5,
  },
  auditRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  auditDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.brass,
    marginTop: 5,
  },
  empty: {
    textAlign: 'center',
    color: colors.inkFaint,
    fontSize: 12.5,
    paddingVertical: 26,
    fontFamily: fonts.inter,
  },
});
