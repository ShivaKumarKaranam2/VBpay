import { act, fireEvent, render, waitFor } from '@testing-library/react-native';

import App from '../App';

jest.mock('expo-camera', () => ({
  useCameraPermissions: () => [{ granted: false }, jest.fn()],
  CameraView: () => null,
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
  it('moves from URI entry to a timer-free alert', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        impulse_probability: 0.8,
        alert_required: true,
        reason: 'Impulsive mood',
        source: 'deterministic_fallback',
      }),
    });

    const { getByLabelText, getByText } = await render(<App />);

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
      expect(getByText('Cancel & Save ₹120')).toBeTruthy();
    });
    expect(getByText('Proceed to Pay')).toBeTruthy();
  });
});
