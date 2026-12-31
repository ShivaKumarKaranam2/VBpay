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
  fetchUpiApps: jest.fn().mockResolvedValue([
    { package: 'com.phonepe.app', name: 'PhonePe' },
  ]),
  openUpiIntent: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
}));

describe('VBpay core payment flow', () => {
  it('opens directly to Home, scans, decides budget instantly, and opens UPI handoff', async () => {
    globalThis.fetch = jest.fn().mockImplementation(async () => ({
      ok: true,
      json: async () => ({
        answer: 'Steady start today — ₹500 budget ready.',
        model: 'sarvam-105b',
      }),
    }));

    const { getByLabelText, getByText } = await render(<App />);

    await waitFor(() => {
      expect(getByText('QR Scan')).toBeTruthy();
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

    // Over-budget check (default accountStore budget is 100 -> 650 triggers Red Alert inline)
    await act(async () => {
      fireEvent.changeText(getByLabelText('Payment amount'), '650');
    });
    expect(getByText(/Out of budget by ₹550/)).toBeTruthy();
    expect(getByText('Proceed to Pay ₹650')).toBeTruthy();

    // Direct handoff to payment app chooser (no intermediate risk screen)
    await act(async () => {
      fireEvent.press(getByText('Proceed to Pay ₹650'));
    });

    await waitFor(() => {
      expect(getByText('PhonePe')).toBeTruthy();
    });
  });
});
