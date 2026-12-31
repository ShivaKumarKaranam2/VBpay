import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, usePathname, useRouter } from 'expo-router';

import { useSafeInsets } from '../../hooks/useSafeInsets';
import { tokens } from '../../theme/tokens';

function CustomTabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeInsets();

  const isActive = (route: string) =>
    route === '/' ? pathname === '/' || pathname === '/index' : pathname === route;

  return (
    <View style={[styles.tabBar, { paddingBottom: insets.bottom }]}>
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel="Home"
        style={styles.tabItem}
        onPress={() => router.navigate('/')}
      >
        <Text style={[styles.tabIcon, isActive('/') && styles.tabActive]}>⌂</Text>
        <Text style={[styles.tabText, isActive('/') && styles.tabActive]}>Home</Text>
      </Pressable>

      <Pressable
        accessibilityRole="tab"
        accessibilityLabel="Statements"
        style={styles.tabItem}
        onPress={() => router.navigate('/statements')}
      >
        <Text style={[styles.tabIcon, isActive('/statements') && styles.tabActive]}>▤</Text>
        <Text style={[styles.tabText, isActive('/statements') && styles.tabActive]}>Statements</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Scan UPI QR"
        style={styles.qrFab}
        onPress={() => router.push('/scan')}
      >
        <Text style={styles.qrFabText}>QR</Text>
      </Pressable>

      <Pressable
        accessibilityRole="tab"
        accessibilityLabel="Savings"
        style={styles.tabItem}
        onPress={() => router.navigate('/savings')}
      >
        <Text style={[styles.tabIcon, isActive('/savings') && styles.tabActive]}>◎</Text>
        <Text style={[styles.tabText, isActive('/savings') && styles.tabActive]}>Savings</Text>
      </Pressable>

      <Pressable
        accessibilityRole="tab"
        accessibilityLabel="Coach"
        style={styles.tabItem}
        onPress={() => router.navigate('/coach')}
      >
        <Text style={[styles.tabIcon, isActive('/coach') && styles.tabActive]}>✦</Text>
        <Text style={[styles.tabText, isActive('/coach') && styles.tabActive]}>Coach</Text>
      </Pressable>

      <Pressable
        accessibilityRole="tab"
        accessibilityLabel="Profile"
        style={styles.tabItem}
        onPress={() => router.push('/profile')}
      >
        <Text style={styles.tabIcon}>○</Text>
        <Text style={styles.tabText}>Profile</Text>
      </Pressable>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => <CustomTabBar />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="statements" />
      <Tabs.Screen name="savings" />
      <Tabs.Screen name="coach" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: tokens.palette.obsidianCard,
    borderTopWidth: 1,
    borderTopColor: tokens.palette.glassBorder,
  },
  tabItem: {
    alignItems: 'center',
    gap: 2,
  },
  tabIcon: {
    fontSize: 14,
    color: tokens.palette.textMuted,
  },
  tabText: {
    color: tokens.palette.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  tabActive: {
    color: tokens.palette.violetSoft,
  },
  qrFab: {
    width: 48,
    height: 48,
    marginTop: -22,
    borderRadius: 16,
    backgroundColor: tokens.palette.violetBright,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  qrFabText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
