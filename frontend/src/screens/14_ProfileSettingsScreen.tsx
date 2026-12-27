import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { openNotificationListenerSettings } from '../native/NotificationListenerBridge';
import {
  loadAccountData,
  saveAccountData,
} from '../state/accountStore';

export function ProfileSettingsScreen({
  onLogout,
  notificationListenerAvailable = false,
}: {
  onLogout: () => void;
  notificationListenerAvailable?: boolean;
}) {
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
    <View style={styles.container}>
      <Text style={styles.title}>Profile & Settings</Text>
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
  container: { flex: 1, padding: 24, backgroundColor: '#F8FAFC' },
  title: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
  label: { marginTop: 20, color: '#475569', fontWeight: '700' },
  input: {
    marginTop: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  row: { marginTop: 12, padding: 16, borderRadius: 12, backgroundColor: '#FFFFFF' },
  rowText: { color: '#334155', fontWeight: '700' },
  logout: { marginTop: 24, padding: 16, borderRadius: 12, backgroundColor: '#DC2626' },
  logoutText: { color: '#FFFFFF', textAlign: 'center', fontWeight: '800' },
});
