import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from 'react';
import {
  Alert,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { tokens } from './src/theme/tokens';
import { AuthProvider, useAuth } from './src/context/AuthContext';

import { HomeScreen } from './src/screens/04_HomeScreen';
import { SplashScreen } from './src/screens/01_SplashScreen';
import { IntroCarouselScreen } from './src/screens/02_IntroCarouselScreen';
import { PrivacyPersonaScreen } from './src/screens/03_PrivacyPersonaScreen';
import { IntelligenceSavingsScreen } from './src/screens/12_IntelligenceSavingsScreen';
import { AICoachScreen } from './src/screens/13_AICoachScreen';
import { ProfileSettingsScreen } from './src/screens/14_ProfileSettingsScreen';
import type { QRScannerScreenProps } from './src/screens/05_QRScannerScreen';
import { AmountPurseScreen } from './src/screens/06_AmountPurseScreen';
import { UPIHandoffScreen } from './src/screens/09_UPIHandoffScreen';
import { PendingConfirmationScreen } from './src/screens/10_PendingConfirmationScreen';
import {
  chatWithCoach,
  createTransaction,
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
  type LoggedTx,
} from './src/state/accountStore';
import { clearPrivateData } from './src/state/clearPrivateData';

type Step = 'home' | 'scan' | 'amount' | 'handoff' | 'confirm';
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
) as ComponentType<{ localTransactions?: LoggedTx[] }>;

function buildLocalAdvisorLine(
  txs: LoggedTx[],
  dailyBudget: number,
  remainingBudget: number,
) {
  const spent = Math.max(0, dailyBudget - remainingBudget);
  if (!txs.length) {
    return `₹${remainingBudget} budget ready today — scan a UPI QR to track your spending pace.`;
  }
  const confirmed = txs.filter((t) => t.confirmationState !== 'cancelled');
  const top = confirmed[0];
  if (spent > dailyBudget) {
    return `Over today's ₹${dailyBudget} plan by ₹${spent - dailyBudget} — pause non-essential scans.`;
  }
  if (top) {
    return `Spent ₹${spent} of ₹${dailyBudget} today (${top.category ?? 'Other'} via ${top.merchant} is latest).`;
  }
  return `Nice discipline — ₹${remainingBudget} left in today's ₹${dailyBudget} plan.`;
}

export default function App() {
  const { user, loading, loginWithGoogle, authLogout } = useAuth();

  // If still loading initial state, show splash
  if (loading) {
    return (
      <AuthProvider>
        <SplashScreen onContinue={() => setMode('intro')} />
      </AuthProvider>
    );
  }

  // If user is not logged in, show onboarding/login flow
  if (!user) {
    return (
      <AuthProvider>
        <Suspense fallback={<View style={styles.loading} />}>
          <StatusBar barStyle="light-content" />
          <View style={styles.center}>
            <Text style={styles.welcomeTitle}>VBpay Wallet</Text>
            <Text style={styles.welcomeSub}>Smart UPI Guard</Text>
            <Pressable style={styles.continueBtn} onPress={() => setMode('intro')}>
              <Text style={styles.continueText}>Continue</Text>
            </Pressable>
          </View>
        </Suspense>
      </AuthProvider>
    );
  }

  // User is logged in - render main app UI
  // Real app opens directly to Home; auth/onboarding can be added cleanly later
  const [mode, setMode] = useState<Mode>('demo');
  const [step, setStep] = useState<Step>('home');
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [profileOpen, setProfileOpen] = useState(false);
  const [manualUri, setManualUri] = useState('');
  const [merchant, setMerchant] = useState('Merchant');
  const [payeeAddress, setPayeeAddress] = useState('merchant@upi');
  const [amount, setAmount] = useState('');
  const [pending, setPending] = useState<PendingConfirmation | null>(null);
  const [apps, setApps] = useState<UpiApp[]>([]);
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [logStatus, setLogStatus] = useState('');
  const [mood, setMood] = useState('Needed');
  const [repeatVisitCount, setRepeatVisitCount] = useState(0);
  const [category, setCategory] = useState('Other');
  const [dailyBudget, setDailyBudget] = useState(500);
  const [hourlyIncome, setHourlyIncome] = useState(300);
  const [persona, setPersona] = useState('Balanced Saver');
  const [transactions, setTransactions] = useState<LoggedTx[]>([]);
  const [advisorLine, setAdvisorLine] = useState('');

  useEffect(() => {
    void loadAppState()
      .then((state) => {
        if (state.persona) {
          setPersona(state.persona);
        }
      })
      .catch(() => undefined);
    void loadAccountData()
      .then((account) => {
        setDailyBudget(account.settings.dailyBudget || 500);
        setHourlyIncome(account.settings.hourlyIncome || 300);
        setPersona(account.persona || 'Balanced Saver');
        const loaded = (account.transactions ?? []) as LoggedTx[];
        setTransactions(loaded.slice().reverse());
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

  const { spentToday, savedByPausing } = useMemo(() => {
    let spent = 0;
    let saved = 0;
    for (const tx of transactions) {
      const amt = Number(tx.amount) || 0;
      if (tx.confirmationState === 'cancelled') {
        saved += amt;
      } else {
        spent += amt;
      }
    }
    return { spentToday: spent, savedByPausing: saved };
  }, [transactions]);

  const remainingBudget = useMemo(
    () => Math.max(0, dailyBudget - spentToday),
    [dailyBudget, spentToday],
  );

  useEffect(() => {
    const fallback = buildLocalAdvisorLine(
      transactions,
      dailyBudget,
      remainingBudget,
    );
    setAdvisorLine(fallback);
    let cancelled = false;
    const timer = setTimeout(() => {
      void chatWithCoach(
        'Give a single short 1-line insight about my spending nature right now.',
        persona,
        {
          walletContext: {
            daily_budget: dailyBudget,
            remaining_budget: remainingBudget,
            spent_today: spentToday,
            recent_transactions: transactions.slice(0, 5),
          },
        },
      )
        .then((res) => {
          if (!cancelled && res?.answer) {
            const singleLine = String(res.answer).split('\n')[0].trim();
            if (singleLine) {
              setAdvisorLine(singleLine);
            }
          }
        })
        .catch(() => undefined);
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [transactions, dailyBudget, remainingBudget, spentToday, persona]);

  useEffect(() => {
    if (step === 'handoff') {
      setHandoffOpen(true);
      void getInstalledUpiApps().then(setApps);
    }
  }, [step]);

  const completeOnboarding = async (chosenPersona: string) => {
    await saveAppState({ onboardingComplete: true, persona: chosenPersona });
    const account = await loadAccountData();
    await saveAccountData({ ...account, persona: chosenPersona });
    setPersona(chosenPersona);
    setMode('demo');
  };

  const handleLogout = async () => {
    await clearPrivateData();
    await saveAppState({ onboardingComplete: false, persona: 'neutral' });
    setTransactions([]);
    setProfileOpen(false);
    setStep('home');
  };

  const acceptUri = (value: string) => {
    const parsed = parseUpiUri(value);
    if (!parsed) {
      Alert.alert('Invalid UPI QR', 'Use a standard upi://pay INR URI.');
      return;
    }
    setPayeeAddress(parsed.payeeAddress);
    setMerchant(parsed.payeeName);
    setCategory(inferMerchantCategory(parsed.payeeAddress));
    setAmount(parsed.amount ? String(parsed.amount) : '');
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
      regretCheckAt: Date.now() + 24 * 60 * 60 * 1000,
    };
    setPending(value);
    await savePendingConfirmation(value);
    return value;
  };

  const proceedToPaymentApps = async () => {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert('Enter an amount', 'The amount must be greater than zero.');
      return;
    }
    await savePending('pending');
    setHandoffOpen(true);
    setStep('handoff');
  };

  const cancelAndSaveFromAmount = async () => {
    const numericAmount = Number(amount) || 0;
    const entry = await savePending('cancelled');
    await appendAccountTransaction({
      idempotencyKey: entry.idempotencyKey,
      amount: numericAmount,
      merchant,
      category,
      confirmationState: 'cancelled',
      timestamp: Date.now(),
    });
    setTransactions((prev) => [
      {
        id: entry.idempotencyKey,
        merchant,
        amount: numericAmount,
        category,
        confirmationState: 'cancelled',
        timestamp: Date.now(),
      },
      ...prev,
    ]);
    await clearPendingConfirmation();
    setPending(null);
    setStep('home');
    setActiveTab('home');
    void createTransaction({
      idempotencyKey: entry.idempotencyKey,
      amount: numericAmount,
      merchant,
      confirmationState: 'cancelled',
    }).catch(() => undefined);
  };

  const handoff = async (packageName?: string) => {
    const activePending = pending ?? (await savePending('pending'));
    setHandoffOpen(false);
    const uri =
      activePending.upiUri ??
      buildUpiUri({
        payeeAddress,
        payeeName: merchant,
        amount: Number(amount),
      });
    try {
      await launchUpi(uri, packageName || undefined);
      setStep('confirm');
    } catch {
      Alert.alert(
        'No UPI App Found',
        'Could not open a UPI payment app on this device.',
      );
      setStep('confirm');
    }
  };

  const logConfirmation = async (
    confirmationState: 'confirmed' | 'cancelled',
  ) => {
    if (!pending) {
      setStep('home');
      setActiveTab('home');
      return;
    }
    const tx: LoggedTx = {
      id: pending.idempotencyKey,
      amount: pending.amount,
      merchant: pending.merchant,
      category,
      confirmationState,
      timestamp: Date.now(),
    };
    await appendAccountTransaction({
      idempotencyKey: pending.idempotencyKey,
      amount: pending.amount,
      merchant: pending.merchant,
      category,
      confirmationState,
      timestamp: Date.now(),
    });
    setTransactions((prev) => [tx, ...prev]);
    setLogStatus(
      confirmationState === 'confirmed'
        ? 'Payment logged'
        : 'Cancelled payment logged',
    );
    await clearPendingConfirmation();
    setPending(null);
    setStep('home');
    setActiveTab('home');
    void createTransaction({
      idempotencyKey: pending.idempotencyKey,
      amount: pending.amount,
      merchant: pending.merchant,
      confirmationState,
    }).catch(() => undefined);
  };

  if (mode === 'splash') {
    return <SplashScreen onContinue={() => setMode('intro')} />;
  }

  if (mode === 'intro') {
    return <IntroCarouselScreen onContinue={() => setMode('privacy')} />;
  }

  if (mode === 'privacy') {
    return (
      <PrivacyPersonaScreen
        onComplete={(chosen) => void completeOnboarding(chosen)}
      />
    );
  }

  if (step === 'confirm') {
    return (
      <>
        <StatusBar barStyle="light-content" />
        <PendingConfirmationScreen
          amount={pending?.amount ?? Number(amount)}
          merchant={pending?.merchant ?? merchant}
          status={logStatus}
          onConfirmed={() => void logConfirmation('confirmed')}
          onCancelled={() => void logConfirmation('cancelled')}
        />
      </>
    );
  }

  if (step === 'handoff') {
    return (
      <>
        <StatusBar barStyle="light-content" />
        <UPIHandoffScreen
          apps={apps}
          visible={handoffOpen}
          merchant={merchant}
          amount={Number(amount) || 0}
          onOpen={() => setHandoffOpen(true)}
          onClose={() => {
            setHandoffOpen(false);
            setStep('amount');
          }}
          onSelect={(packageName) => void handoff(packageName)}
        />
      </>
    );
  }

  if (step === 'amount') {
    return (
      <>
        <StatusBar barStyle="light-content" />
        <AmountPurseScreen
          amount={Number(amount) || 0}
          merchant={merchant}
          remainingBudget={remainingBudget}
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
          onEvaluate={() => void proceedToPaymentApps()}
          onCancelAndSave={() => void cancelAndSaveFromAmount()}
          onBack={() => setStep('scan')}
        />
      </>
    );
  }

  if (step === 'home') {
    if (profileOpen) {
      return (
        <>
          <StatusBar barStyle="light-content" />
          <ProfileSettingsScreen
            onLogout={() => void handleLogout()}
            onBack={() => setProfileOpen(false)}
          />
        </>
      );
    }

    if (activeTab === 'statements') {
      return (
        <View style={styles.tabPage}>
          <StatusBar barStyle="light-content" />
          <Suspense fallback={<View style={styles.loading} />}>
            <StatementsSpendMapScreen localTransactions={transactions} />
          </Suspense>
          <TabBar
            active={activeTab}
            onChange={setActiveTab}
            onProfile={() => setProfileOpen(true)}
            onScan={() => setStep('scan')}
          />
        </View>
      );
    }

    if (activeTab === 'savings') {
      return (
        <View style={styles.tabPage}>
          <StatusBar barStyle="light-content" />
          <IntelligenceSavingsScreen />
          <TabBar
            active={activeTab}
            onChange={setActiveTab}
            onProfile={() => setProfileOpen(true)}
            onScan={() => setStep('scan')}
          />
        </View>
      );
    }

    if (activeTab === 'coach') {
      return (
        <View style={styles.tabPage}>
          <StatusBar barStyle="light-content" />
          <AICoachScreen />
          <TabBar
            active={activeTab}
            onChange={setActiveTab}
            onProfile={() => setProfileOpen(true)}
            onScan={() => setStep('scan')}
          />
        </View>
      );
    }

    return (
      <View style={styles.tabPage}>
        <StatusBar barStyle="light-content" />
        <HomeScreen
          remainingBudget={remainingBudget}
          dailyBudget={dailyBudget}
          savedByPausing={savedByPausing}
          advisorLine={advisorLine}
          transactions={transactions}
          onScan={() => setStep('scan')}
          onNavigateTab={setActiveTab}
        />
        <TabBar
          active={activeTab}
          onChange={setActiveTab}
          onProfile={() => setProfileOpen(true)}
          onScan={() => setStep('scan')}
        />
      </View>
    );
  }

  return (
    <AuthProvider>
      <Suspense fallback={<View style={styles.loading} />}>
        <StatusBar barStyle="light-content" />
        <QRScannerScreen
          manualUri={manualUri}
          onManualUriChange={setManualUri}
          onUseUri={() => acceptUri(manualUri)}
          onBarcodeScanned={acceptUri}
          onVoiceTranscript={(text) => void handleVoiceTranscript(text)}
          onVoiceAudio={(base64, language) =>
            void handleVoiceAudio(base64, language)
          }
          onBack={() => setStep('home')}
        />
      </Suspense>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: '#0B0D14',
  },
  tabPage: {
    flex: 1,
    backgroundColor: '#0B0D14',
  },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: '#121622',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.14)',
  },
  tabItem: {
    alignItems: 'center',
    gap: 2,
  },
  tabIcon: {
    fontSize: 14,
    color: '#94A3B8',
  },
  tabText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  tabActive: {
    color: '#C4B5FD',
  },
  qrFab: {
    width: 48,
    height: 48,
    marginTop: -22,
    borderRadius: 16,
    backgroundColor: '#7B3FE4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  qrFabText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  // Login screen styles (shown when user is not authenticated)
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: tokens.palette.textPrimary,
    marginBottom: 10,
    textAlign: 'center',
  },
  welcomeSub: {
    fontSize: 14,
    color: tokens.palette.textMuted,
    marginBottom: 20,
    textAlign: 'center',
  },
  continueBtn: {
    backgroundColor: tokens.palette.violetBright,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  continueText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
});

function TabBar({
  active,
  onChange,
  onProfile,
  onScan,
}: {
  active: Tab;
  onChange: (tab: Tab) => void;
  onProfile: () => void;
  onScan?: () => void;
}) {
  const leftTabs: Array<{ key: Tab; label: string; icon: string }> = [
    { key: 'home', label: 'Home', icon: '⌂' },
    { key: 'statements', label: 'Statements', icon: '▤' },
  ];
  const rightTabs: Array<{ key: Tab; label: string; icon: string }> = [
    { key: 'savings', label: 'Savings', icon: '◎' },
    { key: 'coach', label: 'Coach', icon: '✦' },
  ];
  return (
    <View style={styles.tabBar}>
      {leftTabs.map((tab) => (
        <Pressable
          key={tab.key}
          accessibilityRole="tab"
          accessibilityLabel={tab.label}
          style={styles.tabItem}
          onPress={() => onChange(tab.key)}
        >
          <Text style={[styles.tabIcon, active === tab.key && styles.tabActive]}>
            {tab.icon}
          </Text>
          <Text style={[styles.tabText, active === tab.key && styles.tabActive]}>
            {tab.label}
          </Text>
        </Pressable>
      ))}
      {onScan ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Scan UPI QR"
          style={styles.qrFab}
          onPress={onScan}
        >
          <Text style={styles.qrFabText}>QR</Text>
        </Pressable>
      ) : null}
      {rightTabs.map((tab) => (
        <Pressable
          key={tab.key}
          accessibilityRole="tab"
          accessibilityLabel={tab.label}
          style={styles.tabItem}
          onPress={() => onChange(tab.key)}
        >
          <Text style={[styles.tabIcon, active === tab.key && styles.tabActive]}>
            {tab.icon}
          </Text>
          <Text style={[styles.tabText, active === tab.key && styles.tabActive]}>
            {tab.label}
          </Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel="Profile"
        style={styles.tabItem}
        onPress={onProfile}
      >
        <Text style={styles.tabIcon}>○</Text>
        <Text style={styles.tabText}>Profile</Text>
      </Pressable>
    </View>
  );
}
