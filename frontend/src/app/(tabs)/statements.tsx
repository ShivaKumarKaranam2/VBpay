import { lazy, Suspense, type ComponentType } from 'react';
import { View } from 'react-native';

import type { LoggedTx } from '../../state/accountStore';
import { useWallet } from '../../state/WalletContext';
import { tokens } from '../../theme/tokens';

const StatementsSpendMapScreen = lazy(() =>
  Promise.resolve({
    default: require('../../screens/11_StatementsSpendMapScreen')
      .StatementsSpendMapScreen,
  }),
) as ComponentType<{ localTransactions?: LoggedTx[] }>;

export default function StatementsRoute() {
  const { transactions } = useWallet();
  return (
    <Suspense fallback={<View style={{ flex: 1, backgroundColor: tokens.palette.obsidian }} />}>
      <StatementsSpendMapScreen localTransactions={transactions} />
    </Suspense>
  );
}
