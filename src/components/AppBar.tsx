import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../icons/Icon';
import { staffDisplayName } from '../lib/parse';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import type { RouteKey, SubviewKey } from '../types';
import { useAppState } from '../context/AppStateContext';
import { useAuth } from '../context/AuthContext';

const SUB_TITLES: Record<SubviewKey, string> = {
  expenses: 'Expenses',
  maintenance: 'Maintenance',
  announcements: 'Announcements',
  visitors: 'Visitor Log',
  kitchen: 'Kitchen Stock',
  staff: 'Staff',
  audit: 'Audit Log',
};

const ROUTE_TITLES: Partial<Record<RouteKey, string>> = {
  rooms: 'Rooms',
  tenants: 'Tenants',
  payments: 'Payments',
  more: 'More',
};

export function AppBar() {
  const { route, subview, showToast, closeSub } = useAppState();
  const { staffUser, signOutStaff } = useAuth();

  const displayName = staffUser
    ? staffDisplayName(staffUser.full_name, staffUser.email)
    : 'Staff';
  const initial = displayName.charAt(0).toUpperCase();

  if (route === 'home') {
    return (
      <View style={styles.bar}>
        <View>
          <Text style={styles.hi}>Good afternoon</Text>
          <Text style={styles.who}>{displayName} 👋</Text>
        </View>
        <Pressable
          style={styles.avatarBtn}
          onPress={() => {
            showToast(`Signed in as ${displayName}${staffUser?.is_owner ? ' · Owner' : ''}`);
          }}
          onLongPress={() => {
            signOutStaff();
          }}
        >
          <Text style={styles.avatarText}>{initial}</Text>
        </Pressable>
      </View>
    );
  }

  if (route === 'more' && subview) {
    return (
      <View style={styles.bar}>
        <Pressable style={styles.iconBtn} onPress={closeSub}>
          <Icon name="chevronleft" size={18} color={colors.ink} />
        </Pressable>
        <Text style={styles.title}>{SUB_TITLES[subview]}</Text>
        <View style={styles.spacer} />
      </View>
    );
  }

  return (
    <View style={styles.bar}>
      <Text style={styles.title}>{ROUTE_TITLES[route]}</Text>
      <Pressable style={styles.iconBtn} onPress={() => showToast('Search coming soon')}>
        <Icon name="search" size={15} color={colors.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: 20,
    paddingTop: 2,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  hi: {
    fontFamily: fonts.interMedium,
    fontSize: 12,
    color: colors.inkFaint,
  },
  who: {
    fontFamily: fonts.fraunces,
    fontSize: 22,
    color: colors.ink,
    marginTop: 1,
  },
  title: {
    fontFamily: fonts.fraunces,
    fontSize: 21,
    color: colors.ink,
    flex: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.brassTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.frauncesBold,
    fontSize: 14,
    color: colors.brassDeep,
  },
  spacer: { width: 36 },
});
