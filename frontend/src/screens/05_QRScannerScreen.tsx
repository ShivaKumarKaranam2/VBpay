import { CameraView } from 'expo-camera';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export function QRScannerScreen({
  permissionGranted,
  requestPermission,
  manualUri,
  onManualUriChange,
  onUseUri,
  onBarcodeScanned,
}: {
  permissionGranted: boolean;
  requestPermission: () => void;
  manualUri: string;
  onManualUriChange: (value: string) => void;
  onUseUri: () => void;
  onBarcodeScanned: (value: string) => void;
}) {
  if (!permissionGranted) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Scan a UPI QR</Text>
        <Pressable style={styles.primary} onPress={requestPermission}>
          <Text style={styles.primaryText}>Allow Camera</Text>
        </Pressable>
        <TextInput
          accessibilityLabel="UPI URI"
          value={manualUri}
          onChangeText={onManualUriChange}
          placeholder="upi://pay?pa=..."
          style={styles.input}
        />
        <Pressable style={styles.primary} onPress={onUseUri}>
          <Text style={styles.primaryText}>Use URI</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.cameraContainer}>
      <CameraView
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => onBarcodeScanned(data)}
      />
      <View style={styles.pill}>
        <Text style={styles.pillText}>Remaining budget ₹100</Text>
      </View>
      <Pressable style={styles.mic}>
        <Text style={styles.micText}>Voice Mic</Text>
      </Pressable>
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
  cameraContainer: {
    flex: 1,
  },
  title: {
    marginBottom: 24,
    fontSize: 28,
    fontWeight: '800',
  },
  input: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  primary: {
    marginTop: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#16A34A',
  },
  primaryText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
  pill: {
    position: 'absolute',
    top: 80,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  pillText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  mic: {
    position: 'absolute',
    right: 24,
    bottom: 36,
    padding: 16,
    borderRadius: 999,
    backgroundColor: '#0F172A',
  },
  micText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
