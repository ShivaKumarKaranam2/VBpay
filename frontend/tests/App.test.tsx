import { act, fireEvent, render, waitFor } from '@testing-library/react-native';

import App from '../App';

jest.mock('expo-camera', () => ({
  useCameraPermissions: () => [{ granted: false }, jest.fn()],
  CameraView: () => null,
}));

jest.mock('../src/screens/05_QRScannerScreen', () => ({
  QRScannerScreen: (props: {
    manualUri: string;
    onManualUriChange: (value: string) => void;
    onUseUri: () => void;
  }) => {
    const React = require('react');
    const { Pressable, Text, TextInput, View } = require('react-native');
    return React.createElement(
      View,
      null,
      React.createElement(TextInput, {
        accessibilityLabel: 'UPI URI',
        value: props.manualUri,
        onChangeText: props.onManualUriChange,
      }),
      React.createElement(
        Pressable,
        { onPress: props.onUseUri },
        React.createElement(Text, null, 'Use URI'),
      ),
    );
  },
}));

jest.mock('../src/screens/11_StatementsSpendMapScreen', () => ({
  StatementsSpendMapScreen: () => null,
}));

jest.mock('expo-speech-recognition', () => ({
  ExpoSpeechRecognitionModule: {
    requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
    start: jest.fn(),
  },
  useSpeechRecognitionEvent: jest.fn(),
}));

jest.mock('expo-file-system/legacy', () => ({
  EncodingType: { Base64: 'base64' },
  readAsStringAsync: jest.fn().mockResolvedValue(''),
}));

jest.mock('react-native-maps', () => ({
  __esModule: true,
  default: () => null,
  Marker: () => null,
}));

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ granted: false }),
  getCurrentPositionAsync: jest.fn(),
}));

jest.mock('expo-print', () => ({
  printToFileAsync: jest.fn().mockResolvedValue({ uri: 'file:///statement.pdf' }),
}));

jest.mock('react-native-gifted-charts', () => ({
  BarChart: () => null,
}));

jest.mock('react-native-upi-launcher', () => ({
  fetchUpiApps: jest.fn().mockResolvedValue([]),
  openUpiIntent: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
}));

describe('VBpay demo loop', () => {
  it('moves from onboarding through URI entry to instant risk', async () => {
    globalThis.fetch = jest.fn().mockImplementation(async (url: string) => {
      const persona = url.includes('/persona/submit');
      return {
        ok: true,
        json: async () =>
          persona
            ? { persona: 'Balanced Saver', confidence: 0.8 }
            : {
                impulse_probability: 0.8,
                alert_required: true,
                reason: 'Impulsive mood',
                source: 'deterministic_fallback',
              },
      };
    });

    const { getByLabelText, getByText, getByTestId } = await render(<App />);

    await waitFor(() => {
      expect(getByText('Continue')).toBeTruthy();
    });
    await act(async () => {
      fireEvent.press(getByText('Continue'));
    });
    await act(async () => {
      fireEvent.press(getByText('Next'));
    });
    await act(async () => {
      fireEvent.press(getByText('Next'));
    });
    await act(async () => {
      fireEvent.press(getByText('Continue'));
    });
    for (let card = 0; card < 4; card += 1) {
      await act(async () => {
        fireEvent.press(getByText('Quick impulse now'));
      });
      await act(async () => {
        fireEvent.press(getByText('Next'));
      });
    }
    await act(async () => {
      fireEvent.press(getByText('Quick impulse now'));
    });
    await act(async () => {
      fireEvent.press(getByText('Start VBpay'));
    });
    await act(async () => {
      fireEvent.press(getByText('QR Scan'));
    });
    await act(async () => {
      fireEvent.changeText(
        getByLabelText('UPI URI'),
        'upi://pay?pa=merchant@upi&pn=Coffee%20Shop&am=120&cu=INR',
      );
    });
    await act(async () => {
      fireEvent.press(getByText('Use URI').parent!);
    });
    await waitFor(() => {
      expect(getByLabelText('Payment amount')).toBeTruthy();
    });
    fireEvent.changeText(getByLabelText('Payment amount'), '120');
    fireEvent.press(getByText('Check Spend Risk'));
    await waitFor(() => {
      expect(getByText('Evaluate Spend')).toBeTruthy();
    });
    expect(getByTestId('evaluate-spend')).toBeTruthy();
  });
});
