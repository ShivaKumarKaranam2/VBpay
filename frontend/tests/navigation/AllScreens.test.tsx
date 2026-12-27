import { render } from '@testing-library/react-native';

import { SplashScreen } from '../../src/screens/01_SplashScreen';
import { IntroCarouselScreen } from '../../src/screens/02_IntroCarouselScreen';
import { PrivacyPersonaScreen } from '../../src/screens/03_PrivacyPersonaScreen';
import { HomeScreen } from '../../src/screens/04_HomeScreen';
import { StatementsSpendMapScreen } from '../../src/screens/11_StatementsSpendMapScreen';
import { IntelligenceSavingsScreen } from '../../src/screens/12_IntelligenceSavingsScreen';
import { AICoachScreen } from '../../src/screens/13_AICoachScreen';
import { ProfileSettingsScreen } from '../../src/screens/14_ProfileSettingsScreen';
import { AmountPurseScreen } from '../../src/screens/06_AmountPurseScreen';
import { InstantRiskScreen } from '../../src/screens/07_InstantRiskScreen';
import { RedAlertScreen } from '../../src/screens/08_RedAlertScreen';
import { UPIHandoffScreen } from '../../src/screens/09_UPIHandoffScreen';
import { PendingConfirmationScreen } from '../../src/screens/10_PendingConfirmationScreen';

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ granted: false }),
  getCurrentPositionAsync: jest.fn(),
}));
jest.mock('expo-print', () => ({ printToFileAsync: jest.fn() }));
jest.mock('react-native-maps', () => ({
  __esModule: true,
  default: () => null,
  Marker: () => null,
}));
jest.mock('react-native-gifted-charts', () => ({ BarChart: () => null }));

describe('all screen components', () => {
  it('render without crashing', async () => {
    const screens = [
      <SplashScreen onContinue={() => undefined} />,
      <IntroCarouselScreen onContinue={() => undefined} />,
      <PrivacyPersonaScreen onComplete={() => undefined} />,
      <HomeScreen remainingBudget={100} savedByPausing={240} onScan={() => undefined} />,
      <AmountPurseScreen
        amount={100}
        mood="Bored"
        category="Food"
        repeatVisitCount={1}
        hourlyIncome={100}
        onAmountChange={() => undefined}
        onMoodChange={() => undefined}
        onCategoryChange={() => undefined}
        onEvaluate={() => undefined}
      />,
      <InstantRiskScreen onEvaluate={() => undefined} />,
      <RedAlertScreen
        savedAmount={100}
        strictMode={false}
        onCancel={() => undefined}
        onProceed={() => undefined}
      />,
      <UPIHandoffScreen
        apps={[]}
        visible={false}
        onOpen={() => undefined}
        onClose={() => undefined}
        onSelect={() => undefined}
      />,
      <PendingConfirmationScreen
        amount={100}
        merchant="Merchant"
        status=""
        onConfirmed={() => undefined}
        onCancelled={() => undefined}
      />,
      <StatementsSpendMapScreen />,
      <IntelligenceSavingsScreen />,
      <AICoachScreen />,
      <ProfileSettingsScreen onLogout={() => undefined} />,
    ];
    for (const screen of screens) {
      await render(screen);
    }
  });
});
