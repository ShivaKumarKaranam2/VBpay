import { PendingConfirmationScreen } from '../screens/10_PendingConfirmationScreen';
import { useWallet } from '../state/WalletContext';

export default function ConfirmRoute() {
  const { pending, amount, merchant, logStatus, logConfirmation } = useWallet();

  return (
    <PendingConfirmationScreen
      amount={pending?.amount ?? (Number(amount) || 0)}
      merchant={pending?.merchant ?? merchant}
      status={logStatus}
      onConfirmed={() => void logConfirmation('confirmed')}
      onCancelled={() => void logConfirmation('cancelled')}
    />
  );
}
