import { useRouter } from 'expo-router';

import { AmountPurseScreen } from '../screens/06_AmountPurseScreen';
import { useWallet } from '../state/WalletContext';

export default function AmountRoute() {
  const router = useRouter();
  const {
    amount,
    setAmount,
    merchant,
    remainingBudget,
    mood,
    setMood,
    category,
    updateCategory,
    repeatVisitCount,
    hourlyIncome,
    proceedToPaymentApps,
    cancelAndSaveFromAmount,
  } = useWallet();

  return (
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
      onCategoryChange={updateCategory}
      onEvaluate={() => void proceedToPaymentApps()}
      onCancelAndSave={() => void cancelAndSaveFromAmount()}
      onBack={() => router.back()}
    />
  );
}
