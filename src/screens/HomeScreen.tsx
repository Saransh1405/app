import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChipRow } from '../components/ChipRow';
import { KpiCard } from '../components/KpiCard';
import { ListCard } from '../components/ListCard';
import { SectionHead } from '../components/SectionHead';
import { Icon } from '../icons/Icon';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAppState } from '../context/AppStateContext';
import { CURRENT_MONTH, money, pct } from '../utils/helpers';

export function HomeScreen() {
  const { data, helpers, activeProperty, setActiveProperty, go, openSheet, openSub } = useAppState();

  const scopeTenants = helpers.activeTenants().filter((t) => helpers.inScope(helpers.propOfRoom(t.room_id)));
  const collected = data.payments
    .filter(
      (p) =>
        p.for_month === CURRENT_MONTH &&
        helpers.inScope(helpers.propOfRoom(data.tenants.find((t) => t.id === p.tenant_id)?.room_id ?? null)),
    )
    .reduce((s, p) => s + p.amount, 0);
  const expected = scopeTenants.reduce((s, t) => s + t.monthly_fee, 0);
  const pending = Math.max(expected - collected, 0);
  const totalRooms = data.rooms.filter((r) => helpers.inScope(r.property_id));
  const occRooms = totalRooms.filter((r) => helpers.tenantsInRoom(r.id).length > 0);
  const openTickets = data.maintenance.filter((m) => m.status === 'open').length;

  const propertyOptions = [
    { key: '', label: 'All properties' },
    ...data.properties.map((p) => ({ key: p.id, label: p.name })),
  ];

  const recent = data.payments
    .filter((p) =>
      helpers.inScope(helpers.propOfRoom(data.tenants.find((t) => t.id === p.tenant_id)?.room_id ?? null)),
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  const pegRooms = data.rooms.filter((r) => helpers.inScope(r.property_id)).slice(0, 14);

  return (
    <View>
      <ChipRow options={propertyOptions} active={activeProperty} onSelect={setActiveProperty} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kpiScroll}>
        <KpiCard label="Collected · Jul" value={money(collected)} trend={collected >= expected ? 'up' : 'flat'} sub={`${pct(collected, expected)}% of expected`} />
        <KpiCard label="Occupancy" value={`${occRooms.length} / ${totalRooms.length}`} trend="flat" sub="rooms filled" />
        <KpiCard label="Pending dues" value={money(pending)} trend={pending > 0 ? 'down' : 'up'} sub={pending > 0 ? 'to collect' : 'all clear'} />
        <KpiCard label="Open tickets" value={String(openTickets)} trend={openTickets > 0 ? 'down' : 'up'} sub="maintenance" />
      </ScrollView>

      <SectionHead title="Room status" linkLabel="See all" onLinkPress={() => go('rooms')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pegScroll}>
        {pegRooms.map((r) => {
          const st = helpers.roomStatus(r.id);
          const border = st === 'paid' ? colors.paid : st === 'partial' ? colors.partial : st === 'unpaid' ? colors.unpaid : colors.vacant;
          return (
            <Pressable key={r.id} style={styles.pegChip} onPress={() => openSheet('roomDetail', r.id)}>
              <Text style={styles.pegNum}>{r.room_number}</Text>
              <View style={[styles.pegDot, { backgroundColor: border }]} />
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionHead title="Quick actions" />
      <View style={styles.quickGrid}>
        {[
          { icon: 'coins' as const, label: 'Record payment', action: () => openSheet('payment') },
          { icon: 'users' as const, label: 'Add tenant', action: () => openSheet('tenant') },
          { icon: 'receipt' as const, label: 'Log expense', action: () => openSheet('expense') },
          { icon: 'wrench' as const, label: 'View tickets', action: () => { go('more'); openSub('maintenance'); } },
        ].map((item) => (
          <Pressable key={item.label} style={styles.quickCard} onPress={item.action}>
            <View style={styles.quickIcon}>
              <Icon name={item.icon} size={17} color={colors.brassDeep} />
            </View>
            <Text style={styles.quickLabel}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      <SectionHead title="Recent activity" linkLabel="See all" onLinkPress={() => go('payments')} />
      <ListCard>
        {recent.length ? (
          recent.map((p) => {
            const t = data.tenants.find((x) => x.id === p.tenant_id);
            const room = helpers.roomById(t?.room_id ?? null);
            return (
              <Pressable key={p.id} style={styles.paymentRow} onPress={() => go('payments')}>
                <View style={styles.prIcon}>
                  <Icon name="coins" size={15} color={colors.paid} />
                </View>
                <View style={styles.mid}>
                  <Text style={styles.rowTitle}>{t?.name ?? '—'}</Text>
                  <Text style={styles.rowSub}>{room?.room_number ?? '—'} · {p.date}</Text>
                </View>
                <Text style={styles.prAmt}>{money(p.amount)}</Text>
              </Pressable>
            );
          })
        ) : (
          <Text style={styles.empty}>No recent activity.</Text>
        )}
      </ListCard>
    </View>
  );
}

const styles = StyleSheet.create({
  kpiScroll: { gap: 11, paddingBottom: 6, marginBottom: 4 },
  pegScroll: { gap: 8, paddingBottom: 4, marginBottom: 6 },
  pegChip: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 10,
    minWidth: 52,
    alignItems: 'center',
    gap: 6,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  pegNum: { fontFamily: fonts.mono, fontSize: 11.5, color: colors.ink },
  pegDot: { width: 7, height: 7, borderRadius: 4 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 6 },
  quickCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 12,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  quickIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.brassTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontFamily: fonts.interSemiBold,
    fontSize: 12.2,
    color: colors.ink,
    flex: 1,
    lineHeight: 16,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  prIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.paidTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: { flex: 1, minWidth: 0 },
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
  prAmt: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.ink,
  },
  empty: {
    textAlign: 'center',
    color: colors.inkFaint,
    fontSize: 12.5,
    paddingVertical: 26,
    fontFamily: fonts.inter,
  },
});
