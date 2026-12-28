import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import * as Print from 'expo-print';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';
import { BarChart } from 'react-native-gifted-charts';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { fetchStatement } from '../services/api';
import { DemoDataBadge } from '../components/DemoDataBadge';
import { RupeeText } from '../components/RupeeText';
import { tokens } from '../theme/tokens';

const periods = ['Daily', 'Weekly', 'Monthly', 'Yearly'] as const;

export function StatementsSpendMapScreen() {
  const [period, setPeriod] = useState<(typeof periods)[number]>('Daily');
  const [total, setTotal] = useState(0);
  const [transactions, setTransactions] = useState<
    Array<{ id: string; amount: number; merchant: string; category: string }>
  >([]);
  const [location, setLocation] = useState<Location.LocationObjectCoords | null>(null);
  const categoryTotals = transactions.reduce<Record<string, number>>(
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
    <View style={styles.container}>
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
        <RupeeText style={styles.copy}>Demo data • ₹{total.toFixed(2)} spent</RupeeText>
        {transactions.slice(0, 3).map((transaction) => (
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
  container: { flex: 1, padding: 24, backgroundColor: '#F8FAFC' },
  title: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
  periodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  period: { padding: 10, borderRadius: 12, backgroundColor: '#E2E8F0' },
  active: { backgroundColor: '#BBF7D0' },
  card: { marginTop: 16, padding: 20, borderRadius: 16, backgroundColor: '#FFFFFF' },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  copy: { marginTop: 8, color: '#64748B' },
  entry: { marginTop: 6, color: '#334155' },
  map: {
    flex: 1,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#DBEAFE',
  },
  mapView: {
    width: '100%',
    height: '100%',
  },
  mapText: { color: '#1E3A8A', fontWeight: '700' },
  export: {
    marginTop: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#16A34A',
  },
  exportText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
  insights: {
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  insight: {
    marginBottom: 6,
    color: '#334155',
  },
});
