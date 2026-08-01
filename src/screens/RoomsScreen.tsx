import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChipRow } from '../components/ChipRow';
import { GroupLabel } from '../components/SummaryCard';
import { Pill } from '../components/Pill';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import type { Room } from '../types/database';
import { useAppState } from '../context/AppStateContext';
import { money } from '../utils/helpers';

export function RoomsScreen() {
  const { data, helpers, roomFilter, setRoomFilter, openSheet } = useAppState();
  const chips = ['all', 'paid', 'partial', 'unpaid', 'vacant'].map((c) => ({ key: c, label: c }));

  let any = false;
  const sections: { name: string; rooms: Room[] }[] = [];

  data.properties.forEach((p) => {
    if (!helpers.inScope(p.id)) return;
    let rooms = data.rooms.filter((r) => r.property_id === p.id);
    if (roomFilter !== 'all') rooms = rooms.filter((r) => helpers.roomStatus(r.id) === roomFilter);
    if (!rooms.length) return;
    any = true;
    sections.push({ name: p.name, rooms });
  });

  return (
    <View>
      <ChipRow options={chips} active={roomFilter} onSelect={setRoomFilter} />
      {sections.map((section) => (
        <View key={section.name}>
          <GroupLabel>{section.name}</GroupLabel>
          <View style={styles.grid}>
            {section.rooms.map((r) => {
              const ts = helpers.tenantsInRoom(r.id);
              const st = helpers.roomStatus(r.id);
              const border =
                st === 'paid' ? colors.paid : st === 'partial' ? colors.partial : st === 'unpaid' ? colors.unpaid : colors.vacant;
              const names = ts.length ? ts.map((t) => t.name.split(' ')[0]).join(', ') : 'Vacant';
              const fee = ts.reduce((s, t) => s + t.monthly_fee, 0);
              return (
                <Pressable
                  key={r.id}
                  style={[styles.card, { borderLeftColor: border }, st === 'vacant' && styles.vacantCard]}
                  onPress={() => openSheet('roomDetail', r.id)}
                >
                  <View style={styles.top}>
                    <Text style={styles.num}>{r.room_number}</Text>
                    <Pill status={st} />
                  </View>
                  <Text style={styles.occ} numberOfLines={1}>{names}</Text>
                  <View style={styles.feeRow}>
                    <Text style={styles.fee}>{ts.length ? money(fee) : '—'}</Text>
                    <Text style={styles.cap}>{r.capacity} bed{r.capacity > 1 ? 's' : ''}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      {!any && <Text style={styles.empty}>No rooms match this filter.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 4,
  },
  card: {
    width: '48%',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderLeftWidth: 4,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  vacantCard: { opacity: 0.72 },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 7,
    gap: 6,
  },
  num: {
    fontFamily: fonts.mono,
    fontSize: 13.5,
    color: colors.ink,
  },
  occ: {
    fontFamily: fonts.inter,
    fontSize: 11.8,
    color: colors.inkSoft,
    marginBottom: 9,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  fee: {
    fontFamily: fonts.mono,
    fontSize: 12.6,
    color: colors.ink,
  },
  cap: {
    fontFamily: fonts.interMedium,
    fontSize: 9.8,
    color: colors.inkFaint,
  },
  empty: {
    textAlign: 'center',
    color: colors.inkFaint,
    fontSize: 12.5,
    paddingVertical: 26,
    fontFamily: fonts.inter,
  },
});
