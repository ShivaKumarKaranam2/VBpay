import { useEffect, useState } from 'react';
import { useCameraPermissions } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { BottomSheet } from './src/components/BottomSheet';
import { RedAlert } from './src/components/RedAlert';
import { RupeeNotePurse } from './src/components/RupeeNotePurse';
import { RupeeText } from './src/components/RupeeText';
import { MoodSelector } from './src/components/MoodSelector';
import { RegretCheckPin } from './src/components/RegretCheckPin';
import { TimeCostMirror } from './src/components/TimeCostMirror';
import { HomeScreen } from './src/screens/04_HomeScreen';
import { QRScannerScreen } from './src/screens/05_QRScannerScreen';
import { createTransaction, evaluateSpend } from './src/services/api';
import {
  loadPendingConfirmation,
  savePendingConfirmation,
  clearPendingConfirmation,
  type PendingConfirmation,
} from './src/services/pendingConfirmation';
import {
  getInstalledUpiApps,
  launchUpi,
  type UpiApp,
} from './src/services/upiHandoff';
import { buildUpiUri, parseUpiUri } from './src/services/upiUri';
import { recordMerchantVisit } from './src/services/merchantMemory';

type Step = 'home' | 'scan' | 'amount' | 'alert' | 'handoff' | 'confirm';

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [step, setStep] = useState<Step>('home');
  const [manualUri, setManualUri] = useState('');
  const [merchant, setMerchant] = useState('Merchant');
  const [payeeAddress, setPayeeAddress] = useState('merchant@upi');
  const [amount, setAmount] = useState('120');
  const [pending, setPending] = useState<PendingConfirmation | null>(null);
  const [apps, setApps] = useState<UpiApp[]>([]);
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [logStatus, setLogStatus] = useState('');
  const [mood, setMood] = useState('Bored');
  const [repeatVisitCount, setRepeatVisitCount] = useState(0);
  const [strictMode, setStrictMode] = useState(true);

  useEffect(() => {
    void loadPendingConfirmation().then((value) => {
      if (value) {
        setPending(value);
        setStep('confirm');
      }
    });
  }, []);

  useEffect(() => {
    if (step === 'handoff') {
      void getInstalledUpiApps().then(setApps);
    }
  }, [step]);

  const acceptUri = (value: string) => {
    const parsed = parseUpiUri(value);
    if (!parsed) {
      Alert.alert('Invalid UPI QR', 'Use a standard upi://pay INR URI.');
      return;
    }
    setPayeeAddress(parsed.payeeAddress);
    setMerchant(parsed.payeeName);
    setAmount(parsed.amount ? String(parsed.amount) : '120');
    void recordMerchantVisit(parsed.payeeAddress).then(setRepeatVisitCount);
    setStep('amount');
  };

  const evaluate = async () => {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert('Enter an amount', 'The amount must be greater than zero.');
      return;
    }

    try {
      const result = await evaluateSpend({
        amount: numericAmount,
        dailyBudget: 100,
        merchant,
        mood: 'bored',
      });
      setStep(result.alert_required ? 'alert' : 'handoff');
    } catch {
      setStep(numericAmount > 100 ? 'alert' : 'handoff');
    }
  };

  const savePending = async (
    confirmationState: 'pending' | 'confirmed' | 'cancelled',
  ) => {
    const numericAmount = Number(amount);
    const upiUri = buildUpiUri({
      payeeAddress,
      payeeName: merchant,
      amount: numericAmount,
    });
    const value: PendingConfirmation = {
      idempotencyKey: `vbpay-${Date.now()}`,
      merchant,
      amount: numericAmount,
      upiUri,
      confirmationState,
    };
    setPending(value);
    await savePendingConfirmation(value);
  };

  const cancelAndSave = async () => {
    await savePending('cancelled');
    setStep('confirm');
  };

  const proceed = async () => {
    await savePending('pending');
    setStep('handoff');
  };

  const handoff = async (packageName?: string) => {
    if (!pending) {
      await savePending('pending');
    }
    setHandoffOpen(false);
    const uri =
      pending?.upiUri ??
      buildUpiUri({
        payeeAddress,
        payeeName: merchant,
        amount: Number(amount),
      });
    await launchUpi(uri, packageName);
    setStep('confirm');
  };

  const logConfirmation = async (confirmationState: 'confirmed' | 'cancelled') => {
    if (!pending) {
      return;
    }
    try {
      await createTransaction({
        idempotencyKey: pending.idempotencyKey,
        amount: pending.amount,
        merchant: pending.merchant,
        confirmationState,
      });
      setLogStatus(
        confirmationState === 'confirmed'
          ? 'Payment logged'
          : 'Cancelled payment logged',
      );
      await clearPendingConfirmation();
      setPending(null);
    } catch (error) {
      setLogStatus(error instanceof Error ? error.message : 'Logging failed');
    }
  };

  if (step === 'alert') {
    return (
      <RedAlert
        savedAmount={Number(amount)}
        onCancel={() => void cancelAndSave()}
        onProceed={() => void proceed()}
        strictMode={strictMode}
      />
    );
  }

  if (step === 'confirm') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Paid ₹{pending?.amount ?? amount} to {pending?.merchant ?? merchant}?</Text>
        <Pressable
          style={styles.primary}
          onPress={() => void logConfirmation('confirmed')}
        >
          <Text style={styles.primaryText}>Yes, Log It</Text>
        </Pressable>
        <Pressable
          style={styles.secondary}
          onPress={() => void logConfirmation('cancelled')}
        >
          <Text style={styles.secondaryText}>No, Cancelled</Text>
        </Pressable>
        {logStatus ? <Text style={styles.status}>{logStatus}</Text> : null}
      </View>
    );
  }

  if (step === 'handoff') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Choose a UPI app</Text>
        <Pressable style={styles.primary} onPress={() => setHandoffOpen(true)}>
          <Text style={styles.primaryText}>Open UPI Handoff</Text>
        </Pressable>
        <BottomSheet visible={handoffOpen} onClose={() => setHandoffOpen(false)}>
          {(apps.length ? apps : [
            { packageName: 'com.phonepe.app', appName: 'PhonePe' },
            { packageName: 'com.google.android.apps.nbu.paisa.user', appName: 'GPay' },
            { packageName: 'net.one97.paytm', appName: 'Paytm' },
            { packageName: 'in.org.npci.upiapp', appName: 'BHIM' },
          ]).map((app) => (
            <Pressable
              key={app.packageName}
              style={styles.appRow}
              onPress={() => void handoff(app.packageName)}
            >
              <Text style={styles.appText}>{app.appName}</Text>
            </Pressable>
          ))}
        </BottomSheet>
      </View>
    );
  }

  if (step === 'amount') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Enter amount</Text>
        <TextInput
          accessibilityLabel="Payment amount"
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
          style={styles.input}
        />
        <RupeeText style={styles.amount}>₹{amount}</RupeeText>
        <RupeeNotePurse amount={Number(amount) || 0} />
        <MoodSelector value={mood} onChange={setMood} />
        <TimeCostMirror amount={Number(amount) || 0} hourlyIncome={100} />
        <RegretCheckPin />
        <Text style={styles.repeat}>Repeat visit: {repeatVisitCount}</Text>
        <Pressable style={styles.primary} onPress={() => void evaluate()}>
          <Text style={styles.primaryText}>Check Spend Risk</Text>
        </Pressable>
      </View>
    );
  }

  if (step === 'home') {
    return (
      <HomeScreen
        remainingBudget={100}
        savedByPausing={240}
        onScan={() => setStep('scan')}
      />
    );
  }

  return (
    <QRScannerScreen
      permissionGranted={Boolean(permission?.granted)}
      requestPermission={() => void requestPermission()}
      manualUri={manualUri}
      onManualUriChange={setManualUri}
      onUseUri={() => acceptUri(manualUri)}
      onBarcodeScanned={acceptUri}
    />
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
  cameraOverlay: {
    position: 'absolute',
    top: 80,
    left: 24,
    right: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
  },
  cameraTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  title: {
    marginBottom: 24,
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
  },
  input: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  amount: {
    marginBottom: 16,
    fontSize: 36,
    fontWeight: '800',
    color: '#0F172A',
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
  secondary: {
    marginTop: 12,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  secondaryText: {
    color: '#991B1B',
    textAlign: 'center',
    fontWeight: '700',
  },
  appRow: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  appText: {
    fontSize: 18,
    fontWeight: '700',
  },
  status: {
    marginTop: 16,
    textAlign: 'center',
    color: '#166534',
  },
  repeat: {
    marginTop: 12,
    color: '#475569',
  },
});
