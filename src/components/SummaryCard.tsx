import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = {
  label: string;
  value: string;
  sub: string;
};

export function SummaryCard({ label, value, sub }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.sub}>{sub}</Text>
    </View>
  );
}

export function GroupLabel({ children }: { children: ReactNode }) {
  return <Text style={styles.group}>{children}</Text>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.forest,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginBottom: 16,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  label: {
    fontFamily: fonts.interMedium,
    fontSize: 12,
    color: colors.paper,
    opacity: 0.75,
    marginBottom: 6,
  },
  value: {
    fontFamily: fonts.mono,
    fontSize: 27,
    color: colors.paper,
    letterSpacing: -0.5,
  },
  sub: {
    fontFamily: fonts.inter,
    fontSize: 11.3,
    color: colors.paper,
    opacity: 0.72,
    marginTop: 5,
  },
  group: {
    fontFamily: fonts.interBold,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.66,
    color: colors.inkFaint,
    marginTop: 16,
    marginBottom: 8,
    marginHorizontal: 2,
  },
});
