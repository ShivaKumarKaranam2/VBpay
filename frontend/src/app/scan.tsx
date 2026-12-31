import { lazy, Suspense, type ComponentType } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';

import type { QRScannerScreenProps } from '../screens/05_QRScannerScreen';
import { useWallet } from '../state/WalletContext';
import { tokens } from '../theme/tokens';

const QRScannerScreen = lazy(() =>
  Promise.resolve({
    default: require('../screens/05_QRScannerScreen').QRScannerScreen,
  }),
) as ComponentType<QRScannerScreenProps>;

export default function ScanRoute() {
  const router = useRouter();
  const {
    manualUri,
    setManualUri,
    acceptUri,
    handleVoiceTranscript,
    handleVoiceAudio,
  } = useWallet();

  return (
    <Suspense fallback={<View style={{ flex: 1, backgroundColor: tokens.palette.obsidian }} />}>
      <QRScannerScreen
        manualUri={manualUri}
        onManualUriChange={setManualUri}
        onUseUri={() => acceptUri(manualUri)}
        onBarcodeScanned={acceptUri}
        onVoiceTranscript={(text) => void handleVoiceTranscript(text)}
        onVoiceAudio={(base64, language) =>
          void handleVoiceAudio(base64, language)
        }
        onBack={() => router.back()}
      />
    </Suspense>
  );
}
