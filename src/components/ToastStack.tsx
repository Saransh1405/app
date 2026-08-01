import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAppState } from '../context/AppStateContext';

export function ToastStack() {
  const { toasts } = useAppState();
  if (!toasts.length) return null;

  return (
    <View style={styles.wrap} pointerEvents="none">
      {toasts.map((msg) => (
        <View key={msg} style={styles.toast}>
          <Text style={styles.text}>{msg}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 100,
    alignItems: 'center',
    gap: 8,
    zIndex: 70,
  },
  toast: {
    backgroundColor: colors.forest,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  text: {
    fontFamily: fonts.interSemiBold,
    fontSize: 12.3,
    color: colors.white,
  },
});
