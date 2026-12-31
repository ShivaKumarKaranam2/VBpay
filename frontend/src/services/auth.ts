import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from '../services/supabase';
import { Platform } from 'react-native';

// Google Client IDs - replace with your actual IDs from Google Cloud Console
// These should be read from env vars in production: process.env.EXPO_PUBLIC_*
const iosClientId =
  process.env.EXPO_PUBLIC_IOS_GOOGLE_CLIENT_ID ?? '385700895058-02gcn30vilob390gi4tank0kq96ei7ih.apps.googleusercontent.com';

const androidClientId =
  process.env.EXPO_PUBLIC_ANDROID_GOOGLE_CLIENT_ID ?? '385700895058-02gcn30vilob390gi4tank0kq96ei7ih.apps.googleusercontent.com';

// Complete the OAuth redirect URL matching for the Expo scheme
// @ts-ignore - runtime API not in type definitions
WebBrowser.maybeCompleteUrlMatching = 'vbpay';

// OAuth config for expo-auth-session
const authConfiguration = {
  // iOS config
  ...(Platform.OS === 'ios'
    ? {
        api: {
          ios: {
            clientId: iosClientId,
          },
        },
      }
    : {}),
  // Android config
  ...(Platform.OS === 'android'
    ? {
        api: {
          android: {
            clientId: androidClientId,
            // Allow all domains for Supabase OAuth redirect
            domain: 'supabase.com',
          },
        },
      }
    : {}),

  // Scopes requested from Google
  scopes: ['profile', 'email'],

  // Use the Expo proxy for OAuth (recommended for Expo apps)
  useProxy: true,
};

// OAuth request options - determine which screens/views to show
const expoAuthRequest = {
  // iOS
  ...(Platform.OS === 'ios'
    ? {}
    : {}),
  // Android
  ...(Platform.OS === 'android'
    ? {}
    : {}),
};

/**
 * Initiates the Google OAuth login flow
 * @returns User info from Supabase auth on success
 */
export async function loginWithGoogle() {
  try {
    // Start OAuth authentication with Google using startAuthentication
// @ts-ignore - runtime API not fully typed
    const result = await AuthSession.startAuthentication(
      expoAuthRequest,
      WebBrowser.openAuthSessionAsync
    );

    if (result.type !== 'success') {
      // User cancelled or error
      throw new Error(result.error ?? 'User cancelled login');
    }

    // The result contains the auth tokens/credentials
    // For Google OAuth with Supabase, we need the ID token
    const { id_token, access_token } = result.params;

    if (!id_token) {
      throw new Error('No ID token received from Google OAuth');
    }

    // Exchange the Google ID token with Supabase auth
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      // We pass id_token as it's the Google ID token
      token: id_token,
    });

    if (error) {
      throw new Error(`Supabase auth error: ${error.message}`);
    }

    // Return user session data
    return {
      user: data.user,
      session: data.session,
      accessToken: access_token,
    };
  } catch (error: any) {
    console.error('Google login failed:', error);
    throw error;
  }
}

/**
 * Checks if there's an existing session (on app start)
 * @returns Current user session or null
 */
export async function getExistingSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error('Error fetching session:', error);
    return null;
  }

  return data.session ?? null;
}

/**
 * Signs out the current user from Supabase
 */
export async function logout() {
  await supabase.auth.signOut();
}