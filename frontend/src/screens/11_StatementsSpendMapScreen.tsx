import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import * as Print from 'expo-print';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import { BarChart } from 'react-native-gifted-charts';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { fetchStatement } from '../services/api';
import { DemoDataBadge } from '../components/DemoDataBadge';
import { RupeeText } from '../components/RupeeText';
import { useSafeInsets } from '../hooks/useSafeInsets';
import { tokens } from '../theme/tokens';

const periods = ['Daily', 'Weekly', 'Monthly', 'Yearly'] as const;

export function StatementsSpendMapScreen({
  localTransactions = [],
}: {
  localTransactions?: Array<{
    id?: string;
    amount: number;
    merchant: string;
    category?: string;
    confirmationState?: string;
  }>;
}) {
  const insets = useSafeInsets();
  const [period, setPeriod] = useState<(typeof periods)[number]>('Daily');
  const [total, setTotal] = useState(0);
  const [transactions, setTransactions] = useState<
    Array<{ id: string; amount: number; merchant: string; category: string }>
  >([]);
  const [location, setLocation] = useState<Location.LocationObjectCoords | null>(null);
  const mergedTransactions = [
    ...localTransactions.map((tx, idx) => ({
      id: tx.id ?? `local-${idx}`,
      amount: Number(tx.amount) || 0,
      merchant: tx.merchant || 'Merchant',
      category:
        tx.confirmationState === 'cancelled'
          ? 'Saved'
          : tx.category || 'Other',
    })),
    ...transactions,
  ];
  const displayTotal =
    localTransactions.reduce(
      (sum, tx) =>
        tx.confirmationState === 'cancelled' ? sum : sum + (Number(tx.amount) || 0),
      0,
    ) || total;
  const categoryTotals = mergedTransactions.reduce<Record<string, number>>(
    (totals, transaction) => {
      totals[transaction.category] =
        (totals[transaction.category] ?? 0) + transaction.amount;
      return totals;
    },
    {},
  );
  useEffect(() => {
    void fetchStatement(period.toLowerCase())
      .then((response) => {
        setTotal(response.total);
        setTransactions(response.transactions ?? []);
      })
      .catch(() => setTotal(0));
  }, [period]);

  useEffect(() => {
    void Location.requestForegroundPermissionsAsync()
      .then(async (permission) => {
        if (permission.granted) {
          const position = await Location.getCurrentPositionAsync({});
          setLocation(position.coords);
        }
      })
      .catch(() => undefined);
  }, []);

  const exportPdf = async () => {
    try {
      await Print.printToFileAsync({
        html: `<h1>VBpay ${period} Statement</h1><p>Total: ₹${total.toFixed(2)}</p>${transactions
          .map(
            (transaction) =>
              `<p>${transaction.category} • ${transaction.merchant} • ₹${transaction.amount}</p>`,
          )
          .join('')}`,
      });
      Alert.alert('PDF ready', 'The bank-style statement PDF was generated.');
    } catch {
      Alert.alert('PDF failed', 'The statement could not be exported.');
    }
  };
  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.title}>Statements & Spend Map</Text>
      <DemoDataBadge />
      <View style={styles.periodRow}>
        {periods.map((item) => (
          <Pressable
            key={item}
            style={[styles.period, period === item && styles.active]}
            onPress={() => setPeriod(item)}
          >
            <Text>{item}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{period} statement</Text>
        <RupeeText style={styles.copy}>
          ₹{displayTotal.toFixed(2)} spent • {mergedTransactions.length} entries
        </RupeeText>
        {mergedTransactions.slice(0, 4).map((transaction) => (
          <RupeeText key={transaction.id} style={styles.entry}>
            {transaction.category} • {transaction.merchant} • ₹{transaction.amount}
          </RupeeText>
        ))}
        {Object.entries(categoryTotals).map(([category, value]) => (
          <RupeeText key={category} style={styles.entry}>
            {category} • ₹{value.toFixed(2)}
          </RupeeText>
        ))}
      </View>
      <View style={styles.map}>
        {process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ? (
          <MapView
            style={styles.mapView}
            initialRegion={{
              latitude: location?.latitude ?? 17.385,
              longitude: location?.longitude ?? 78.4867,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
          >
            {location ? (
              <>
                <Marker
                  coordinate={{
                    latitude: location.latitude,
                    longitude: location.longitude,
                  }}
                  title="Current spend zone"
                />
                <Circle
                  center={{
                    latitude: location.latitude,
                    longitude: location.longitude,
                  }}
                  radius={180}
                  fillColor="rgba(220,38,38,0.18)"
                  strokeColor="#DC2626"
                />
                <Polyline
                  coordinates={[
                    {
                      latitude: location.latitude - 0.003,
                      longitude: location.longitude - 0.003,
                    },
                    {
                      latitude: location.latitude,
                      longitude: location.longitude,
                    },
                    {
                      latitude: location.latitude + 0.004,
                      longitude: location.longitude + 0.004,
                    },
                  ]}
                  strokeColor={tokens.categoryDots.travel}
                  strokeWidth={4}
                />
              </>
            ) : null}
          </MapView>
        ) : (
          <Text style={styles.mapText}>
            {location
              ? `Spend Zone: ${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)}`
              : 'Spend Trail: Kondapur → Madhapur → Secunderabad'}
          </Text>
        )}
      </View>
      <BarChart
        height={110}
        barWidth={24}
        spacing={18}
        data={[
          { value: 40, label: 'Mon' },
          { value: 62, label: 'Tue' },
          { value: 35, label: 'Wed' },
          { value: 78, label: 'Thu' },
          { value: 55, label: 'Fri' },
        ]}
      />
      <View style={styles.insights}>
        <Text style={styles.insight}>Danger Zone geofences: 2 detected</Text>
        <Text style={styles.insight}>Commute vs Leisure: 60% / 40%</Text>
        <Text style={styles.insight}>Burn Rate forecast: ₹40 per day</Text>
        <Text style={styles.insight}>Day-of-Week Radar: Friday peak</Text>
      </View>
      <Pressable style={styles.export} onPress={() => void exportPdf()}>
        <Text style={styles.exportText}>Export Bank-Style PDF</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 48, backgroundColor: '#0B0D14' },
  title: { fontSize: 28, fontWeight: '800', color: '#F8FAFC' },
  periodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  period: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#121622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  active: { backgroundColor: '#7B3FE4', borderColor: '#C4B5FD' },
  card: {
    marginTop: 16,
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#F1F5FF',
  },
  cardTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  copy: { marginTop: 8, color: '#475569' },
  entry: { marginTop: 6, color: '#334155' },
  map: {
    flex: 1,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#121622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    padding: 12,
  },
  mapView: {
    width: '100%',
    height: '100%',
  },
  mapText: { color: '#C4B5FD', fontWeight: '700', textAlign: 'center' },
  export: {
    marginTop: 12,
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#7B3FE4',
  },
  exportText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
  insights: {
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#F1F5FF',
  },
  insight: {
    marginBottom: 6,
    color: '#0F172A',
  },
});
