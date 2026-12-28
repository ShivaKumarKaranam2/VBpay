import { useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { EncodingType, readAsStringAsync } from 'expo-file-system/legacy';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { RupeeText } from '../components/RupeeText';

export type QRScannerScreenProps = {
  manualUri: string;
  onManualUriChange: (value: string) => void;
  onUseUri: () => void;
  onBarcodeScanned: (value: string) => void;
  onVoiceTranscript: (value: string) => void;
  onVoiceAudio: (base64: string, language: string) => void;
};

export function QRScannerScreen({
  manualUri,
  onManualUriChange,
  onUseUri,
  onBarcodeScanned,
  onVoiceTranscript,
  onVoiceAudio,
}: QRScannerScreenProps) {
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
      <View style={styles.container}>
        <Text style={styles.title}>Scan a UPI QR</Text>
        <Pressable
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
        onBarcodeScanned={({ data }) => {
          if (data === lastScannedRef.current) {
            return;
          }
          lastScannedRef.current = data;
          onBarcodeScanned(data);
        }}
      />
      <View style={styles.pill}>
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
    backgroundColor: '#BBF7D0',
  },
  languageText: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '700',
  },
});
