import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ActingTechPicker } from '@/components/ActingTechPicker';
import { CaptionBanner } from '@/components/CaptionBanner';
import { ActingTechProvider } from '@/context/ActingTechContext';
import { initDatabase } from '@/db/database';

// Create tables + seed demo data on first launch (runs once per app start).
initDatabase();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ActingTechProvider>
        <StatusBar style="light" />
        <View style={{ flex: 1, backgroundColor: 'white' }}>
          <CaptionBanner />
          <ActingTechPicker />
          <View style={{ flex: 1 }}>
            <Stack
              screenOptions={{
                headerStyle: { backgroundColor: 'white' },
                headerTintColor: '#007AFF',
                headerTitleStyle: { fontWeight: '600', color: '#000' },
                headerBackButtonDisplayMode: 'minimal',
              }}>
              <Stack.Screen name="index" options={{ title: 'Cougar Tech Board' }} />
              <Stack.Screen name="new" options={{ title: 'New Work Order' }} />
              <Stack.Screen name="order/[id]" options={{ title: 'Work Order' }} />
            </Stack>
          </View>
        </View>
      </ActingTechProvider>
    </SafeAreaProvider>
  );
}
