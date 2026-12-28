import {
  lazy,
  Suspense,
  useEffect,
  useState,
  type ComponentType,
} from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { HomeScreen } from './src/screens/04_HomeScreen';
import { SplashScreen } from './src/screens/01_SplashScreen';
import { IntroCarouselScreen } from './src/screens/02_IntroCarouselScreen';
import { PrivacyPersonaScreen } from './src/screens/03_PrivacyPersonaScreen';
import { IntelligenceSavingsScreen } from './src/screens/12_IntelligenceSavingsScreen';
import { AICoachScreen } from './src/screens/13_AICoachScreen';
import { ProfileSettingsScreen } from './src/screens/14_ProfileSettingsScreen';
import type { QRScannerScreenProps } from './src/screens/05_QRScannerScreen';
import { AmountPurseScreen } from './src/screens/06_AmountPurseScreen';
import { InstantRiskScreen } from './src/screens/07_InstantRiskScreen';
import { RedAlertScreen } from './src/screens/08_RedAlertScreen';
import { UPIHandoffScreen } from './src/screens/09_UPIHandoffScreen';
import { PendingConfirmationScreen } from './src/screens/10_PendingConfirmationScreen';
import {
  createTransaction,
  evaluateSpend,
  parseVoice,
  parseVoiceAudio,
} from './src/services/api';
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
import {
  inferMerchantCategory,
  recordMerchantVisit,
  saveMerchantCategory,
} from './src/services/merchantMemory';
import { loadAppState, saveAppState } from './src/state/store';
import {
  appendAccountTransaction,
  loadAccountData,
  saveAccountData,
} from './src/state/accountStore';
import { clearPrivateData } from './src/state/clearPrivateData';

type Step =
  | 'home'
  | 'scan'
  | 'amount'
  | 'risk'
  | 'alert'
  | 'handoff'
  | 'confirm';
type Mode = 'splash' | 'intro' | 'privacy' | 'demo';
type Tab = 'home' | 'statements' | 'savings' | 'coach';

const QRScannerScreen = lazy(() =>
  Promise.resolve({
    default: require('./src/screens/05_QRScannerScreen').QRScannerScreen,
  }),
) as ComponentType<QRScannerScreenProps>;

const StatementsSpendMapScreen = lazy(() =>
  Promise.resolve({
    default: require('./src/screens/11_StatementsSpendMapScreen')
      .StatementsSpendMapScreen,
  }),
);

export default function App() {
  const [mode, setMode] = useState<Mode>('splash');
  const [step, setStep] = useState<Step>('home');
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [profileOpen, setProfileOpen] = useState(false);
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
  const [category, setCategory] = useState('Other');
  const [strictMode, setStrictMode] = useState(true);
  const [dailyBudget, setDailyBudget] = useState(100);
  const [hourlyIncome, setHourlyIncome] = useState(100);

  useEffect(() => {
    void loadAppState()
      .then((state) => {
        if (state.onboardingComplete) {
          setMode('demo');
        }
      })
      .catch(() => undefined);
    void loadAccountData()
      .then((account) => {
        setStrictMode(account.settings.strictMode);
        setDailyBudget(account.settings.dailyBudget);
        setHourlyIncome(account.settings.hourlyIncome);
      })
      .catch(() => undefined);
    void loadPendingConfirmation()
      .then((value) => {
        if (value) {
          setPending(value);
          setStep('confirm');
        }
      })
      .catch(() => undefined);
  }, []);

  const completeOnboarding = async (persona: string) => {
    await saveAppState({ onboardingComplete: true, persona });
    const account = await loadAccountData();
    await saveAccountData({ ...account, persona });
    setMode('demo');
  };

  const logout = async () => {
    await clearPrivateData();
    await saveAppState({ onboardingComplete: false, persona: 'neutral' });
    setProfileOpen(false);
    setMode('splash');
  };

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
    setCategory(inferMerchantCategory(parsed.payeeAddress));
    setAmount(parsed.amount ? String(parsed.amount) : '120');
    void recordMerchantVisit(parsed.payeeAddress).then(setRepeatVisitCount);
    setStep('amount');
  };

  const handleVoiceTranscript = async (text: string) => {
    try {
      const parsed = await parseVoice(text);
      if (parsed.amount) {
        setAmount(String(parsed.amount));
      }
      if (parsed.merchant) {
        setMerchant(parsed.merchant);
      }
      setStep('amount');
    } catch {
      Alert.alert('Voice not parsed', 'Please enter the amount manually.');
    }
  };

  const handleVoiceAudio = async (audioBase64: string, language: string) => {
    try {
      const parsed = await parseVoiceAudio(audioBase64, language);
      if (parsed.amount) {
        setAmount(String(parsed.amount));
      }
      if (parsed.merchant) {
        setMerchant(parsed.merchant);
      }
      setStep('amount');
    } catch {
      Alert.alert('Voice not parsed', 'Please enter the amount manually.');
    }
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
    justification?: string,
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
      regretCheckAt: Date.now() + 24 * 60 * 60 * 1000,
      justification,
    };
    setPending(value);
    await savePendingConfirmation(value);
  };

  const cancelAndSave = async () => {
    await savePending('cancelled');
    setStep('confirm');
  };

  const proceed = async (justification?: string) => {
    await savePending('pending', justification);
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
      await appendAccountTransaction({
        idempotencyKey: pending.idempotencyKey,
        amount: pending.amount,
        merchant: pending.merchant,
        confirmationState,
        timestamp: Date.now(),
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
      <RedAlertScreen
        savedAmount={Number(amount)}
        onCancel={() => void cancelAndSave()}
        onProceed={(justification) => void proceed(justification)}
        strictMode={strictMode}
      />
    );
  }

  if (mode === 'splash') {
    return <SplashScreen onContinue={() => setMode('intro')} />;
  }

  if (mode === 'intro') {
    return <IntroCarouselScreen onContinue={() => setMode('privacy')} />;
  }

  if (mode === 'privacy') {
    return (
      <PrivacyPersonaScreen
        onComplete={(persona) => void completeOnboarding(persona)}
      />
    );
  }

  if (step === 'confirm') {
    return (
      <PendingConfirmationScreen
        amount={pending?.amount ?? Number(amount)}
        merchant={pending?.merchant ?? merchant}
        status={logStatus}
        onConfirmed={() => void logConfirmation('confirmed')}
        onCancelled={() => void logConfirmation('cancelled')}
      />
    );
  }

  if (step === 'handoff') {
    return (
      <UPIHandoffScreen
        apps={apps}
        visible={handoffOpen}
        onOpen={() => setHandoffOpen(true)}
        onClose={() => setHandoffOpen(false)}
        onSelect={(packageName) => void handoff(packageName)}
      />
    );
  }

  if (step === 'amount') {
    return (
      <AmountPurseScreen
        amount={Number(amount) || 0}
        mood={mood}
        category={category}
        repeatVisitCount={repeatVisitCount}
        hourlyIncome={hourlyIncome}
        onAmountChange={setAmount}
        onMoodChange={setMood}
        onCategoryChange={(value) => {
          setCategory(value);
          void saveMerchantCategory(payeeAddress, value);
        }}
        onEvaluate={() => setStep('risk')}
      />
    );
  }

  if (step === 'risk') {
    return <InstantRiskScreen onEvaluate={() => void evaluate()} />;
  }

  if (step === 'home') {
    if (profileOpen) {
      return <ProfileSettingsScreen onLogout={() => void logout()} />;
    }

    if (activeTab === 'statements') {
      return (
        <View style={styles.tabPage}>
          <Suspense fallback={<View style={styles.loading} />}>
            <StatementsSpendMapScreen />
          </Suspense>
          <TabBar active={activeTab} onChange={setActiveTab} onProfile={() => setProfileOpen(true)} />
        </View>
      );
    }

    if (activeTab === 'savings') {
      return (
        <View style={styles.tabPage}>
          <IntelligenceSavingsScreen />
          <TabBar active={activeTab} onChange={setActiveTab} onProfile={() => setProfileOpen(true)} />
        </View>
      );
    }

    if (activeTab === 'coach') {
      return (
        <View style={styles.tabPage}>
          <AICoachScreen />
          <TabBar active={activeTab} onChange={setActiveTab} onProfile={() => setProfileOpen(true)} />
        </View>
      );
    }

    return (
      <View style={styles.tabPage}>
        <HomeScreen
          remainingBudget={dailyBudget}
          dailyBudget={dailyBudget}
          savedByPausing={240}
          onScan={() => setStep('scan')}
        />
        <TabBar active={activeTab} onChange={setActiveTab} onProfile={() => setProfileOpen(true)} />
      </View>
    );
  }

  return (
    <Suspense fallback={<View style={styles.loading} />}>
      <QRScannerScreen
        manualUri={manualUri}
        onManualUriChange={setManualUri}
        onUseUri={() => acceptUri(manualUri)}
        onBarcodeScanned={acceptUri}
        onVoiceTranscript={(text) => void handleVoiceTranscript(text)}
        onVoiceAudio={(base64, language) =>
          void handleVoiceAudio(base64, language)
        }
      />
    </Suspense>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  emptyState: {
    padding: 16,
    color: '#64748B',
    textAlign: 'center',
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
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 36,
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
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 108,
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
  loading: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  tabPage: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
  },
  tabText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
  },
  tabActive: {
    color: '#16A34A',
  },
});

function TabBar({
  active,
  onChange,
  onProfile,
}: {
  active: Tab;
  onChange: (tab: Tab) => void;
  onProfile: () => void;
}) {
  const tabs: Array<{ key: Tab; label: string }> = [
    { key: 'home', label: 'Home' },
    { key: 'statements', label: 'Statements' },
    { key: 'savings', label: 'Savings' },
    { key: 'coach', label: 'Coach' },
  ];
  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => (
        <Pressable key={tab.key} onPress={() => onChange(tab.key)}>
          <Text style={[styles.tabText, active === tab.key && styles.tabActive]}>
            {tab.label}
          </Text>
        </Pressable>
      ))}
      <Pressable onPress={onProfile}>
        <Text style={styles.tabText}>Profile</Text>
      </Pressable>
    </View>
  );
}
