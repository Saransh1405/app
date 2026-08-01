import { StyleSheet, Text, View } from 'react-native';
import { colors, statusColors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = { status: string; label?: string };

export function Pill({ status, label }: Props) {
  const c = statusColors(status);
  const text = label ?? status.replace('_', ' ');

  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.fg }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  text: {
    fontFamily: fonts.interBold,
    fontSize: 10,
    textTransform: 'capitalize',
  },
});
