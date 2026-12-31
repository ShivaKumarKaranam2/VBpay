import { Linking } from 'react-native';

export type UpiApp = {
  packageName: string;
  appName: string;
};

type RawUpiApp = {
  packageName?: string;
  appName?: string;
  package?: string;
  name?: string;
};

export async function getInstalledUpiApps(): Promise<UpiApp[]> {
  try {
    const launcher = require('react-native-upi-launcher') as {
      fetchUpiApps: () => Promise<RawUpiApp[]>;
    };
    const rawApps = await launcher.fetchUpiApps();
    if (!Array.isArray(rawApps)) {
      return [];
    }
    return rawApps
      .map((item) => ({
        packageName: item.packageName ?? item.package ?? '',
        appName: item.appName ?? item.name ?? item.packageName ?? item.package ?? 'UPI App',
      }))
      .filter((item) => Boolean(item.packageName));
  } catch {
    return [];
  }
}

export async function launchUpi(
  uri: string,
  packageName?: string,
): Promise<void> {
  if (packageName) {
    try {
      const launcher = require('react-native-upi-launcher') as {
        openUpiIntent: (uri: string, packageName?: string) => Promise<void>;
      };
      await launcher.openUpiIntent(uri, packageName);
      return;
    } catch {
      // Fall back to system UPI chooser
    }
  }
  await Linking.openURL(uri);
}
