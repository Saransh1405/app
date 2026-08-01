import { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { useAppState } from '../context/AppStateContext';
import { SheetContent } from './SheetContent';

export function BottomSheet() {
  const { sheet, closeSheet } = useAppState();
  const insets = useSafeAreaInsets();
  const visible = !!sheet;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={closeSheet}>
      <Pressable style={styles.overlay} onPress={closeSheet}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
          <Pressable style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 26) }]} onPress={(e) => e.stopPropagation()}>
            <View style={styles.drag} />
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {sheet ? <SheetContent name={sheet.name} arg={sheet.arg} /> : null}
            </ScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <View style={styles.empty}>{children}</View>;
}

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '84%',
    backgroundColor: colors.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 8,
  },
  drag: {
    width: 38,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.line,
    alignSelf: 'center',
    marginVertical: 8,
    marginBottom: 16,
  },
  empty: {
    paddingVertical: 26,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
});
