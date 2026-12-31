import { useRouter } from 'expo-router';

import { ProfileSettingsScreen } from '../screens/14_ProfileSettingsScreen';
import { useWallet } from '../state/WalletContext';

export default function ProfileRoute() {
  const router = useRouter();
  const { logout } = useWallet();

  return (
    <ProfileSettingsScreen
      onLogout={() => void logout()}
      onBack={() => router.back()}
    />
  );
}
