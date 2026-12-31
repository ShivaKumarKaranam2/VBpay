import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';

import { AppErrorBoundary } from '../components/AppErrorBoundary';
import { WalletProvider } from '../state/WalletContext';
import { tokens } from '../theme/tokens';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppErrorBoundary>
        <WalletProvider>
          <StatusBar barStyle="light-content" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: tokens.palette.obsidian },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="scan" />
            <Stack.Screen name="amount" />
            <Stack.Screen name="handoff" options={{ presentation: 'modal' }} />
            <Stack.Screen name="confirm" />
            <Stack.Screen name="profile" options={{ presentation: 'modal' }} />
          </Stack>
        </WalletProvider>
      </AppErrorBoundary>
    </SafeAreaProvider>
  );
}
