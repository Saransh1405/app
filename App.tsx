import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import { Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import { JetBrainsMono_500Medium, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from './src/components/AppBar';
import { BottomSheet } from './src/components/BottomSheet';
import { FAB } from './src/components/FAB';
import { TabBar } from './src/components/TabBar';
import { ToastStack } from './src/components/ToastStack';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AppStateProvider, useAppState } from './src/context/AppStateContext';
import { LoginScreen } from './src/screens/LoginScreen';
import { ScreenRouter } from './src/screens/ScreenRouter';
import { colors } from './src/theme/colors';
import { fonts } from './src/theme/typography';

function BootScreen({ label }: { label: string }) {
  return (
    <View style={styles.boot}>
      <ActivityIndicator size="large" color={colors.forest} />
      <Text style={styles.bootText}>{label}</Text>
    </View>
  );
}

function AppShell() {
  const scrollRef = useRef<ScrollView>(null);
  const { route, subview, loading } = useAppState();

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [route, subview]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />
      <AppBar />
      {loading && (
        <View style={styles.loadingBar}>
          <ActivityIndicator size="small" color={colors.forest} />
        </View>
      )}
      <ScrollView
        ref={scrollRef}
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        showsVerticalScrollIndicator={false}
      >
        <ScreenRouter />
      </ScrollView>
      <FAB />
      <TabBar />
      <ToastStack />
      <BottomSheet />
    </SafeAreaView>
  );
}

function RootNavigator() {
  const { isStaff, loading } = useAuth();

  if (loading) {
    return <BootScreen label="Checking session…" />;
  }

  if (!isStaff) {
    return <LoginScreen />;
  }

  return (
    <AppStateProvider>
      <AppShell />
    </AppStateProvider>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });
  const [fontTimedOut, setFontTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setFontTimedOut(true), 8000);
    return () => clearTimeout(timer);
  }, []);

  const fontsReady = fontsLoaded || fontError != null || fontTimedOut;

  if (!fontsReady) {
    return <BootScreen label="Loading fonts…" />;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 24,
  },
  bootText: {
    fontFamily: fonts.inter,
    fontSize: 14,
    color: colors.inkSoft,
    textAlign: 'center',
  },
  safe: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  loadingBar: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  content: {
    flex: 1,
  },
  contentInner: {
    paddingHorizontal: 20,
    paddingTop: 2,
    paddingBottom: 108,
  },
});
