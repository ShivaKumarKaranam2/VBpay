import { useRouter } from 'expo-router';

import { UPIHandoffScreen } from '../screens/09_UPIHandoffScreen';
import { useWallet } from '../state/WalletContext';

export default function HandoffRoute() {
  const router = useRouter();
  const { apps, handoffOpen, setHandoffOpen, merchant, amount, handoff } =
    useWallet();

  return (
    <UPIHandoffScreen
      apps={apps}
      visible={handoffOpen}
      merchant={merchant}
      amount={Number(amount) || 0}
      onOpen={() => setHandoffOpen(true)}
      onClose={() => {
        setHandoffOpen(false);
        router.back();
      }}
      onSelect={(packageName) => void handoff(packageName)}
    />
  );
}
