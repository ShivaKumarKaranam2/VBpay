import { useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { EncodingType, readAsStringAsync } from 'expo-file-system/legacy';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { RupeeText } from '../components/RupeeText';
import { useSafeInsets } from '../hooks/useSafeInsets';

const PRESET_SCANS = [
  { label: 'Chai Point • ₹150', uri: 'upi://pay?pa=chaipoint@ybl&pn=Chai%20Point&am=150&cu=INR' },
  { label: 'Swiggy • ₹480', uri: 'upi://pay?pa=swiggy@ybl&pn=Swiggy&am=480&cu=INR' },
  { label: 'Apollo • ₹350', uri: 'upi://pay?pa=apollo@okaxis&pn=Apollo%20Pharmacy&am=350&cu=INR' },
  { label: 'Metro • ₹30', uri: 'upi://pay?pa=hmrl@ybl&pn=Metro%20Transit&am=30&cu=INR' },
] as const;

export type PresetScan = {
  label: string;
  uri: string;
};

export type QRScannerScreenProps = {
  manualUri: string;
  presets?: readonly PresetScan[];
  onManualUriChange: (value: string) => void;
  onUseUri: () => void;
  onBarcodeScanned: (value: string) => void;
  onVoiceTranscript: (value: string) => void;
  onVoiceAudio: (base64: string, language: string) => void;
  onBack?: () => void;
};

export function QRScannerScreen({
  manualUri,
  presets = PRESET_SCANS,
  onManualUriChange,
  onUseUri,
  onBarcodeScanned,
  onVoiceTranscript,
  onVoiceAudio,
  onBack,
}: QRScannerScreenProps) {
  const insets = useSafeInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const lastScannedRef = useRef('');
  const [language, setLanguage] = useState('en-IN');
  useSpeechRecognitionEvent('result', (event) => {
    const transcript = event.results[0]?.transcript;
    if (transcript) {
      onVoiceTranscript(transcript);
    }
  });
  useSpeechRecognitionEvent('audioend', (event) => {
    if (event.uri) {
      void readAsStringAsync(event.uri, {
        encoding: EncodingType.Base64,
      }).then((base64) => onVoiceAudio(base64, language));
    }
  });

  const startVoice = async () => {
    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permission.granted) {
      return;
    }
    ExpoSpeechRecognitionModule.start({
      lang: language,
      interimResults: false,
      continuous: false,
      recordingOptions: {
        persist: true,
      },
    });
  };
  if (!permission?.granted) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Scan a UPI QR</Text>
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to Home"
              style={styles.backBtn}
              onPress={onBack}
            >
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
          ) : null}
        </View>
        <Text style={styles.rationale}>
          Camera access lets VBpay scan UPI QR codes locally on your device.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Allow Camera"
          style={styles.primary}
          onPress={() => void requestPermission()}
        >
          <Text style={styles.primaryText}>Allow Camera</Text>
        </Pressable>
        <TextInput
          accessibilityLabel="UPI URI"
          value={manualUri}
          onChangeText={onManualUriChange}
          placeholder="upi://pay?pa=..."
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Use URI"
          style={styles.primary}
          onPress={onUseUri}
        >
          <Text style={styles.primaryText}>Use URI</Text>
        </Pressable>
        <Text style={styles.presetLabel}>Quick Demo Scans</Text>
        <View style={styles.presetGrid}>
          {presets.map((preset) => (
            <Pressable
              key={preset.label}
              accessibilityRole="button"
              accessibilityLabel={`Demo scan ${preset.label}`}
              style={styles.presetChip}
              onPress={() => onBarcodeScanned(preset.uri)}
            >
              <Text style={styles.presetText}>{preset.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.cameraContainer}>
      <CameraView
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => {
          if (data === lastScannedRef.current) {
            return;
          }
          lastScannedRef.current = data;
          onBarcodeScanned(data);
        }}
      />
      <View style={[styles.pill, { top: insets.top + 16 }]}>
        <RupeeText style={styles.pillText}>Remaining budget ₹100</RupeeText>
      </View>
      <View style={styles.languageRow}>
        {['en-IN', 'hi-IN', 'te-IN'].map((locale) => (
          <Pressable
            key={locale}
            style={[styles.language, language === locale && styles.languageActive]}
            onPress={() => setLanguage(locale)}
          >
            <Text style={styles.languageText}>{locale}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable style={styles.mic} onPress={() => void startVoice()}>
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
    backgroundColor: '#0B0D14',
  },
  cameraContainer: {
    flex: 1,
  },
  title: {
    marginBottom: 24,
    fontSize: 28,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  rationale: {
    marginBottom: 12,
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 19,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#121622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  backText: {
    color: '#C4B5FD',
    fontWeight: '700',
    fontSize: 12,
  },
  input: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: '#F1F5FF',
    color: '#0F172A',
  },
  primary: {
    marginTop: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#7B3FE4',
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
    backgroundColor: '#121622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  pillText: {
    color: '#F8FAFC',
    fontWeight: '700',
  },
  mic: {
    position: 'absolute',
    right: 24,
    bottom: 36,
    padding: 16,
    borderRadius: 999,
    backgroundColor: '#7B3FE4',
  },
  micText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  languageRow: {
    position: 'absolute',
    left: 24,
    right: 112,
    bottom: 36,
    flexDirection: 'row',
    gap: 6,
  },
  language: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  languageActive: {
    backgroundColor: '#DDD6FE',
  },
  languageText: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '700',
  },
  presetLabel: {
    marginTop: 20,
    marginBottom: 8,
    color: '#C4B5FD',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#121622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  presetText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
});
