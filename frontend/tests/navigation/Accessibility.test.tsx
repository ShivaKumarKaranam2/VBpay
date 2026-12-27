import { render } from '@testing-library/react-native';

import { SplashScreen } from '../../src/screens/01_SplashScreen';
import { HomeScreen } from '../../src/screens/04_HomeScreen';
import { QRScannerScreen } from '../../src/screens/05_QRScannerScreen';

jest.mock('expo-camera', () => ({
  CameraView: () => null,
}));

jest.mock('expo-speech-recognition', () => ({
  ExpoSpeechRecognitionModule: {
    requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
    start: jest.fn(),
  },
  useSpeechRecognitionEvent: jest.fn(),
}));

describe('screen accessibility', () => {
  it('provides accessible primary actions and inputs', async () => {
    const splash = await render(<SplashScreen onContinue={() => undefined} />);
    expect(splash.getByText('Continue')).toBeTruthy();

    const home = await render(
      <HomeScreen remainingBudget={100} savedByPausing={240} onScan={() => undefined} />,
    );
    expect(home.getByText('QR Scan')).toBeTruthy();

    const scanner = await render(
      <QRScannerScreen
        permissionGranted={false}
        requestPermission={() => undefined}
        manualUri=""
        onManualUriChange={() => undefined}
        onUseUri={() => undefined}
        onBarcodeScanned={() => undefined}
        onVoiceTranscript={() => undefined}
        onVoiceAudio={() => undefined}
      />,
    );
    expect(scanner.getByLabelText('UPI URI')).toBeTruthy();
  });
});
