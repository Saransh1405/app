import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../icons/Icon';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import type { RouteKey } from '../types';
import { useAppState } from '../context/AppStateContext';

const TABS: { key: RouteKey; label: string; icon: IconName }[] = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'rooms', label: 'Rooms', icon: 'door' },
  { key: 'tenants', label: 'Tenants', icon: 'users' },
  { key: 'payments', label: 'Payments', icon: 'coins' },
  { key: 'more', label: 'More', icon: 'grid' },
];

export function TabBar() {
  const insets = useSafeAreaInsets();
  const { route, go } = useAppState();
  const bottomPad = Platform.OS === 'ios' ? Math.max(insets.bottom, 16) : 12;

  return (
    <View style={[styles.bar, { paddingBottom: bottomPad }]}>
      {TABS.map((tab) => {
        const active = route === tab.key;
        return (
          <Pressable key={tab.key} style={styles.btn} onPress={() => go(tab.key)}>
            <Icon name={tab.icon} size={21} color={active ? colors.forest : colors.inkFaint} />
            <Text style={[styles.label, active && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 10,
    paddingHorizontal: 6,
  },
  btn: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  label: {
    fontFamily: fonts.interSemiBold,
    fontSize: 9.8,
    color: colors.inkFaint,
  },
  labelActive: { color: colors.forest },
});
