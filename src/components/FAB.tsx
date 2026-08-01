import { Pressable, StyleSheet } from 'react-native';
import { Icon } from '../icons/Icon';
import { colors } from '../theme/colors';
import { useAppState } from '../context/AppStateContext';

const FAB_MAP: Partial<Record<string, string>> = {
  home: 'payment',
  rooms: 'room',
  tenants: 'tenant',
  payments: 'payment',
};

const SUB_FAB_MAP: Record<string, string> = {
  expenses: 'expense',
  announcements: 'announcement',
  visitors: 'visitor',
  kitchen: 'kitchenItem',
  staff: 'staff',
};

export function FAB() {
  const { route, subview, openSheet } = useAppState();

  let sheetName: string | null = null;
  if (route === 'more') {
    sheetName = subview ? SUB_FAB_MAP[subview] ?? null : null;
  } else {
    sheetName = FAB_MAP[route] ?? null;
  }

  if (!sheetName) return null;

  return (
    <Pressable style={styles.fab} onPress={() => openSheet(sheetName as never)}>
      <Icon name="plus" size={20} color={colors.white} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 94,
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.forest,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.55,
    shadowRadius: 16,
    elevation: 8,
    zIndex: 20,
  },
});
