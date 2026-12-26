import { Linking } from 'react-native';
import {
  fetchUpiApps,
  openUpiIntent,
} from 'react-native-upi-launcher';

export type UpiApp = {
  packageName: string;
  appName: string;
};

export async function getInstalledUpiApps(): Promise<UpiApp[]> {
  try {
    return (await fetchUpiApps()) as unknown as UpiApp[];
  } catch {
    return [];
  }
}

export async function launchUpi(
  uri: string,
  packageName?: string,
): Promise<void> {
  try {
    await openUpiIntent(uri, packageName);
  } catch {
    await Linking.openURL(uri);
  }
}
