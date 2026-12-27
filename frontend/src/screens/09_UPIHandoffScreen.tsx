import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '../components/BottomSheet';
import type { UpiApp } from '../services/upiHandoff';

export function UPIHandoffScreen({
  apps,
  visible,
  onOpen,
  onClose,
  onSelect,
}: {
  apps: UpiApp[];
  visible: boolean;
  onOpen: () => void;
  onClose: () => void;
  onSelect: (packageName: string) => void;
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose a UPI app</Text>
      <Pressable style={styles.primary} onPress={onOpen}>
        <Text style={styles.primaryText}>Open UPI Handoff</Text>
      </Pressable>
      <BottomSheet visible={visible} onClose={onClose}>
        {apps.length ? (
          apps.map((app) => (
            <Pressable
              key={app.packageName}
              style={styles.appRow}
              onPress={() => onSelect(app.packageName)}
            >
              <Text style={styles.appText}>{app.appName}</Text>
            </Pressable>
          ))
        ) : (
          <Text style={styles.empty}>No supported UPI app is installed.</Text>
        )}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  primary: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 36,
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#16A34A',
  },
  primaryText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
  appRow: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  appText: {
    fontSize: 18,
    fontWeight: '700',
  },
  empty: {
    padding: 16,
    color: '#64748B',
    textAlign: 'center',
  },
});
