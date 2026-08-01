import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = {
  title: string;
  linkLabel?: string;
  onLinkPress?: () => void;
};

export function SectionHead({ title, linkLabel, onLinkPress }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      {linkLabel && onLinkPress ? (
        <Pressable onPress={onLinkPress}>
          <Text style={styles.link}>{linkLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 10,
  },
  title: {
    fontFamily: fonts.fraunces,
    fontSize: 15.5,
    color: colors.ink,
  },
  link: {
    fontFamily: fonts.interBold,
    fontSize: 12,
    color: colors.brassDeep,
  },
});
