import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { openNotificationListenerSettings } from '../native/NotificationListenerBridge';
import { useSafeInsets } from '../hooks/useSafeInsets';
import {
  loadAccountData,
  saveAccountData,
} from '../state/accountStore';

export function ProfileSettingsScreen({
  onLogout,
  onBack,
  notificationListenerAvailable = false,
}: {
  onLogout: () => void;
  onBack?: () => void;
  notificationListenerAvailable?: boolean;
}) {
  const insets = useSafeInsets();
  const [budget, setBudget] = useState('100');
  const [income, setIncome] = useState('100');
  const [goal, setGoal] = useState('Coffee to MacBook');
  const [strictMode, setStrictMode] = useState(true);
  const [listener, setListener] = useState(false);
  useEffect(() => {
    void loadAccountData().then((account) => {
      setBudget(String(account.settings.dailyBudget));
      setIncome(String(account.settings.hourlyIncome));
      setGoal(account.settings.primaryGoal);
      setStrictMode(account.settings.strictMode);
      setListener(account.settings.listenerEnabled);
    });
  }, []);

  const persist = async (patch: {
    dailyBudget?: number;
    hourlyIncome?: number;
    primaryGoal?: string;
    strictMode?: boolean;
    listenerEnabled?: boolean;
  }) => {
    const account = await loadAccountData();
    await saveAccountData({
      ...account,
      settings: {
        ...account.settings,
        ...(patch.dailyBudget !== undefined
          ? { dailyBudget: patch.dailyBudget }
          : {}),
        ...(patch.hourlyIncome !== undefined
          ? { hourlyIncome: patch.hourlyIncome }
          : {}),
        ...(patch.primaryGoal !== undefined
          ? { primaryGoal: patch.primaryGoal }
          : {}),
        ...(patch.strictMode !== undefined
          ? { strictMode: patch.strictMode }
          : {}),
        ...(patch.listenerEnabled !== undefined
          ? { listenerEnabled: patch.listenerEnabled }
          : {}),
      },
    });
  };
  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Profile & Settings</Text>
        {onBack ? (
          <Pressable style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>VB</Text>
        </View>
        <View>
          <Text style={styles.profileName}>VBpay Member</Text>
          <Text style={styles.profileSub}>Goal: {goal}</Text>
        </View>
      </View>
      <Text style={styles.label}>Daily budget</Text>
      <TextInput
        accessibilityLabel="Daily budget"
        value={budget}
        onChangeText={(value) => {
          setBudget(value);
          void persist({ dailyBudget: Number(value) || 0 });
        }}
        style={styles.input}
      />
      <Text style={styles.label}>Hourly income</Text>
      <TextInput
        accessibilityLabel="Hourly income"
        value={income}
        onChangeText={(value) => {
          setIncome(value);
          void persist({ hourlyIncome: Number(value) || 0 });
        }}
        style={styles.input}
      />
      <Text style={styles.label}>Primary goal</Text>
      <TextInput
        accessibilityLabel="Primary goal"
        value={goal}
        onChangeText={(value) => {
          setGoal(value);
          void persist({ primaryGoal: value });
        }}
        style={styles.input}
      />
      <Pressable
        style={styles.row}
        onPress={() => {
          const next = !strictMode;
          setStrictMode(next);
          void persist({ strictMode: next });
        }}
      >
        <Text style={styles.rowText}>Strict Mode: {strictMode ? 'On' : 'Off'}</Text>
      </Pressable>
      {notificationListenerAvailable ? (
        <Pressable
          style={styles.row}
          onPress={() => {
            const next = !listener;
            setListener(next);
            void persist({ listenerEnabled: next });
            openNotificationListenerSettings();
          }}
        >
          <Text style={styles.rowText}>
            Payment Listener: {listener ? 'On' : 'Off'}
          </Text>
        </Pressable>
      ) : (
        <View style={styles.row}>
          <Text style={styles.rowText}>
            Payment Listener unavailable in this build
          </Text>
        </View>
      )}
      <Pressable style={styles.logout} onPress={onLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#0B0D14' },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#121622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  backText: { color: '#C4B5FD', fontWeight: '700', fontSize: 12 },
  title: { fontSize: 24, fontWeight: '800', color: '#F8FAFC' },
  profileCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: '#121622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#7B3FE4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  profileName: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  profileSub: { color: '#C4B5FD', fontSize: 12, marginTop: 2 },
  label: { marginTop: 18, color: '#C4B5FD', fontWeight: '700', fontSize: 12 },
  input: {
    marginTop: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: '#F1F5FF',
    color: '#0F172A',
    fontWeight: '700',
  },
  row: {
    marginTop: 12,
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#121622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  rowText: {
    color: '#F8FAFC',
    fontWeight: '700',
  },
  logout: {
    marginTop: 20,
    padding: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.4)',
  },
  logoutText: {
    color: '#FECACA',
    textAlign: 'center',
    fontWeight: '800',
  },
});
