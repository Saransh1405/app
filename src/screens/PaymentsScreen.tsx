import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChipRow } from '../components/ChipRow';
import { ListCard } from '../components/ListCard';
import { SummaryCard } from '../components/SummaryCard';
import { Icon } from '../icons/Icon';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAppState } from '../context/AppStateContext';
import { CURRENT_MONTH, money } from '../utils/helpers';

export function PaymentsScreen() {
  const { data, helpers, paymentsFilter, setPaymentsFilter, openSheet } = useAppState();

  const scope = data.payments.filter((p) =>
    helpers.inScope(helpers.propOfRoom(data.tenants.find((t) => t.id === p.tenant_id)?.room_id ?? null)),
  );
  const monthOnly = paymentsFilter !== 'all';
  const list = (monthOnly ? scope.filter((p) => p.for_month === CURRENT_MONTH) : scope)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));
  const total = list.reduce((s, p) => s + p.amount, 0);

  return (
    <View>
      <ChipRow
        options={[
          { key: 'month', label: 'This month' },
          { key: 'all', label: 'All time' },
        ]}
        active={paymentsFilter}
        onSelect={setPaymentsFilter}
      />
      <SummaryCard
        label="Total collected"
        value={money(total)}
        sub={`${list.length} payment${list.length !== 1 ? 's' : ''}`}
      />
      <ListCard>
        {list.length ? (
          list.map((p) => {
            const t = data.tenants.find((x) => x.id === p.tenant_id);
            const room = helpers.roomById(t?.room_id ?? null);
            return (
              <Pressable key={p.id} style={styles.row} onPress={() => t && openSheet('tenantDetail', t.id)}>
                <View style={styles.icon}>
                  <Icon name="coins" size={16} color={colors.paid} />
                </View>
                <View style={styles.mid}>
                  <Text style={styles.name}>{t?.name ?? '—'}</Text>
                  <Text style={styles.sub}>{room?.room_number ?? '—'} · {p.mode} · {p.date}</Text>
                </View>
                <Text style={styles.amt}>{money(p.amount)}</Text>
              </Pressable>
            );
          })
        ) : (
          <Text style={styles.empty}>No payments recorded.</Text>
        )}
      </ListCard>
    </View>
  );
}

const styles = StyleSheet.create({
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
  amt: {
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
