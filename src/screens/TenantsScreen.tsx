import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChipRow } from '../components/ChipRow';
import { ListCard } from '../components/ListCard';
import { Pill } from '../components/Pill';
import { colors, statusColors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAppState } from '../context/AppStateContext';
import { initials, money } from '../utils/helpers';

export function TenantsScreen() {
  const { data, helpers, tenantShowAll, setTenantsAll, openSheet } = useAppState();

  const list = data.tenants.filter(
    (t) => (tenantShowAll || t.active) && (helpers.inScope(helpers.propOfRoom(t.room_id)) || !t.room_id),
  );

  return (
    <View>
      <ChipRow
        options={[
          { key: 'active', label: 'Active' },
          { key: 'all', label: 'All' },
        ]}
        active={tenantShowAll ? 'all' : 'active'}
        onSelect={(k) => setTenantsAll(k === 'all')}
      />
      <ListCard>
        {list.length ? (
          list.map((t) => {
            const st = helpers.rentState(t);
            const sc = statusColors(st);
            const room = helpers.roomById(t.room_id);
            return (
              <Pressable key={t.id} style={styles.row} onPress={() => openSheet('tenantDetail', t.id)}>
                <View style={[styles.avatar, { backgroundColor: sc.bg }]}>
                  <Text style={[styles.avatarText, { color: sc.fg }]}>{initials(t.name)}</Text>
                </View>
                <View style={styles.mid}>
                  <Text style={styles.name} numberOfLines={1}>{t.name}</Text>
                  <Text style={styles.sub} numberOfLines={1}>
                    {room?.room_number ?? 'Unassigned'} · {room ? helpers.propName(room.property_id) : '—'}
                  </Text>
                </View>
                <View style={styles.right}>
                  <Text style={styles.fee}>{money(t.monthly_fee)}</Text>
                  <Pill status={st} />
                </View>
              </Pressable>
            );
          })
        ) : (
          <Text style={styles.empty}>No tenants found.</Text>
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
  right: { alignItems: 'flex-end', gap: 5 },
  fee: {
    fontFamily: fonts.mono,
    fontSize: 12.3,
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
