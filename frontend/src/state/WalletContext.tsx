import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';

import {
  chatWithCoach,
  createTransaction,
  parseVoice,
  parseVoiceAudio,
} from '../services/api';
import {
  clearPendingConfirmation,
  loadPendingConfirmation,
  savePendingConfirmation,
  type PendingConfirmation,
} from '../services/pendingConfirmation';
import {
  getInstalledUpiApps,
  launchUpi,
  type UpiApp,
} from '../services/upiHandoff';
import { buildUpiUri, parseUpiUri } from '../services/upiUri';
import {
  inferMerchantCategory,
  recordMerchantVisit,
  saveMerchantCategory,
} from '../services/merchantMemory';
import {
  appendAccountTransaction,
  loadAccountData,
  type LoggedTx,
} from './accountStore';
import { clearPrivateData } from './clearPrivateData';
import { loadAppState, saveAppState } from './store';

type WalletContextValue = {
  manualUri: string;
  setManualUri: (value: string) => void;
  merchant: string;
  payeeAddress: string;
  amount: string;
  setAmount: (value: string) => void;
  pending: PendingConfirmation | null;
  apps: UpiApp[];
  handoffOpen: boolean;
  setHandoffOpen: (open: boolean) => void;
  logStatus: string;
  mood: string;
  setMood: (mood: string) => void;
  repeatVisitCount: number;
  category: string;
  updateCategory: (value: string) => void;
  dailyBudget: number;
  hourlyIncome: number;
  remainingBudget: number;
  savedByPausing: number;
  transactions: LoggedTx[];
  advisorLine: string;
  acceptUri: (value: string) => void;
  handleVoiceTranscript: (text: string) => Promise<void>;
  handleVoiceAudio: (audioBase64: string, language: string) => Promise<void>;
  proceedToPaymentApps: () => Promise<void>;
  cancelAndSaveFromAmount: () => Promise<void>;
  handoff: (packageName?: string) => Promise<void>;
  logConfirmation: (state: 'confirmed' | 'cancelled') => Promise<void>;
  logout: () => Promise<void>;
};

const WalletContext = createContext<WalletContextValue | null>(null);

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

export function WalletProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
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
          router.replace('/confirm');
        }
      })
      .catch(() => undefined);
  }, [router]);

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

  const updateCategory = (value: string) => {
    setCategory(value);
    void saveMerchantCategory(payeeAddress, value);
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
    router.push('/amount');
  };

  const handleVoiceTranscript = async (text: string) => {
    try {
      const parsed = await parseVoice(text);
      if (parsed.amount) setAmount(String(parsed.amount));
      if (parsed.merchant) setMerchant(parsed.merchant);
      router.push('/amount');
    } catch {
      Alert.alert('Voice not parsed', 'Please enter the amount manually.');
    }
  };

  const handleVoiceAudio = async (audioBase64: string, language: string) => {
    try {
      const parsed = await parseVoiceAudio(audioBase64, language);
      if (parsed.amount) setAmount(String(parsed.amount));
      if (parsed.merchant) setMerchant(parsed.merchant);
      router.push('/amount');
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
    void getInstalledUpiApps().then(setApps);
    router.push('/handoff');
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
    router.replace('/');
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
      router.replace('/confirm');
    } catch {
      Alert.alert(
        'No UPI App Found',
        'Could not open a UPI payment app on this device.',
      );
      router.replace('/confirm');
    }
  };

  const logConfirmation = async (
    confirmationState: 'confirmed' | 'cancelled',
  ) => {
    if (!pending) {
      router.replace('/');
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
    router.replace('/');
    void createTransaction({
      idempotencyKey: pending.idempotencyKey,
      amount: pending.amount,
      merchant: pending.merchant,
      confirmationState,
    }).catch(() => undefined);
  };

  const logout = async () => {
    await clearPrivateData();
    await saveAppState({ onboardingComplete: false, persona: 'neutral' });
    setTransactions([]);
    router.replace('/');
  };

  return (
    <WalletContext.Provider
      value={{
        manualUri,
        setManualUri,
        merchant,
        payeeAddress,
        amount,
        setAmount,
        pending,
        apps,
        handoffOpen,
        setHandoffOpen,
        logStatus,
        mood,
        setMood,
        repeatVisitCount,
        category,
        updateCategory,
        dailyBudget,
        hourlyIncome,
        remainingBudget,
        savedByPausing,
        transactions,
        advisorLine,
        acceptUri,
        handleVoiceTranscript,
        handleVoiceAudio,
        proceedToPaymentApps,
        cancelAndSaveFromAmount,
        handoff,
        logConfirmation,
        logout,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useWallet must be used inside WalletProvider');
  }
  return ctx;
}
