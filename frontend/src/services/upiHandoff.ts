import { Linking } from 'react-native';

export type UpiApp = {
  packageName: string;
  appName: string;
};

export async function getInstalledUpiApps(): Promise<UpiApp[]> {
  try {
    const launcher = require('react-native-upi-launcher') as {
      fetchUpiApps: () => Promise<UpiApp[]>;
    };
    return await launcher.fetchUpiApps();
  } catch {
    return [];
  }
}

export async function launchUpi(
  uri: string,
  packageName?: string,
): Promise<void> {
  try {
    const launcher = require('react-native-upi-launcher') as {
      openUpiIntent: (uri: string, packageName?: string) => Promise<void>;
    };
    await launcher.openUpiIntent(uri, packageName);
  } catch {
    await Linking.openURL(uri);
  }
}
