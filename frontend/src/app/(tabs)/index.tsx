import { useRouter } from 'expo-router';

import { HomeScreen } from '../../screens/04_HomeScreen';
import { useWallet } from '../../state/WalletContext';

export default function HomeRoute() {
  const router = useRouter();
  const {
    remainingBudget,
    dailyBudget,
    savedByPausing,
    advisorLine,
    transactions,
  } = useWallet();

  return (
    <HomeScreen
      remainingBudget={remainingBudget}
      dailyBudget={dailyBudget}
      savedByPausing={savedByPausing}
      advisorLine={advisorLine}
      transactions={transactions}
      onScan={() => router.push('/scan')}
      onNavigateTab={(tab) => router.navigate(`/${tab}`)}
    />
  );
}
