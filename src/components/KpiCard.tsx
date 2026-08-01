import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = {
  label: string;
  value: string;
  trend: 'up' | 'down' | 'flat';
  sub: string;
};

export function KpiCard({ label, value, trend, sub }: Props) {
  const badgeSymbol = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '•';
  const badgeStyle =
    trend === 'up' ? styles.badgeUp : trend === 'down' ? styles.badgeDown : styles.badgeFlat;

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.label}>{label}</Text>
        <View style={[styles.badge, badgeStyle]}>
          <Text style={[styles.badgeText, badgeStyle]}>{badgeSymbol}</Text>
        </View>
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.sub}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 148,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 15,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  label: {
    fontFamily: fonts.interSemiBold,
    fontSize: 11.3,
    color: colors.inkSoft,
    lineHeight: 15,
    flex: 1,
    paddingRight: 8,
  },
  badge: {
    width: 20,
    height: 20,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeUp: { backgroundColor: colors.paidTint, color: colors.paid },
  badgeDown: { backgroundColor: colors.unpaidTint, color: colors.unpaid },
  badgeFlat: { backgroundColor: colors.vacantTint, color: colors.inkSoft },
  badgeText: {
    fontFamily: fonts.interBold,
    fontSize: 11,
  },
  value: {
    fontFamily: fonts.mono,
    fontSize: 20,
    color: colors.ink,
    letterSpacing: -0.4,
  },
  sub: {
    fontFamily: fonts.inter,
    fontSize: 10.6,
    color: colors.inkFaint,
    marginTop: 5,
  },
});
