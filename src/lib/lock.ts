// App lock: uses the phone's own fingerprint, face or PIN. The app never sees or stores any of them.
import * as LocalAuthentication from 'expo-local-authentication';
import * as ScreenCapture from 'expo-screen-capture';
import { Platform } from 'react-native';

export const canLock = async () => (await LocalAuthentication.getEnrolledLevelAsync()) !== LocalAuthentication.SecurityLevel.NONE;

/** Asks for the phone's lock. If the phone no longer has one, there is nothing to check against. */
export async function unlock(message: string): Promise<boolean> {
  if (!(await canLock())) return true;
  return (await LocalAuthentication.authenticateAsync({ promptMessage: message })).success;
}

/** Hides the list in the recent-apps view. On Android this also blocks screenshots. */
export async function shield(on: boolean) {
  if (Platform.OS === 'android') await (on ? ScreenCapture.preventScreenCaptureAsync('lock') : ScreenCapture.allowScreenCaptureAsync('lock'));
  else await (on ? ScreenCapture.enableAppSwitcherProtectionAsync() : ScreenCapture.disableAppSwitcherProtectionAsync());
}
