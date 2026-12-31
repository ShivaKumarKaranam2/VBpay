# VBpay EAS Build Guide

This guide records the Expo/EAS configuration used to create the Android APK.

## Expo Account

- **Expo username:** `shiva_sk`
- **Expo email:** `shivakumar.since1995@gmail.com`
- **Expo password:** **NOT STORED IN THIS FILE**
- **Password handling:** Enter the account password only in the Expo login prompt.
  Store it in a password manager. Never commit passwords or Expo tokens to Git.
- **Alternative accounts:** `shiva_ksk` is also owned by the same user, but the
  current project is linked to `shiva_sk`.

## Expo Project

- **Project name/slug:** `vbpay`
- **Project URL:** https://expo.dev/accounts/shiva_sk/projects/vbpay
- **Project ID:** `4db8f275-2092-4695-a5ef-7ee650976cd9`
- **Owner:** `shiva_sk`
- **App display name:** `VBpay`
- **Android package:** `com.vbpay.app`
- **App version:** `1.0.0`
- **SDK:** Expo SDK 58

## EAS Build Profile

The `frontend/eas.json` preview profile creates an internal APK:

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

## Required Environment Variable

The preview environment currently has:

```text
EXPO_PUBLIC_API_URL=https://vbpay.onrender.com
```

This is a public Expo environment variable, not a secret. It tells the mobile app where
the FastAPI service is hosted.

For a new EAS environment, set it in the Expo dashboard or with:

```bash
cd frontend
npx eas-cli@latest env:create --environment preview \
  --name EXPO_PUBLIC_API_URL \
  --value https://vbpay.onrender.com \
  --visibility plain-text
```

## Build Steps

1. Open a terminal in the repository.

2. Move to the Expo app directory:

   ```bash
   cd frontend
   ```

3. Verify authentication:

   ```bash
   npx eas-cli@latest whoami
   ```

4. If not logged in, run:

   ```bash
   npx eas-cli@latest login
   ```

   Enter the Expo account email and password when prompted. The password is never
   written to this file.

5. Verify the project:

   ```bash
   npx eas-cli@latest project:info
   ```

   Confirm:

   ```text
   @shiva_sk/vbpay
   4db8f275-2092-4695-a5ef-7ee650976cd9
   ```

6. Run local checks:

   ```bash
   npm run typecheck
   npm test
   npx expo-doctor
   ```

7. Start the internal APK build:

   ```bash
   npx eas-cli@latest build \
     --platform android \
     --profile preview \
     --non-interactive \
     --wait
   ```

8. If EAS asks for Android credentials, use the existing remote credentials:

   ```text
   Build Credentials ltevJDsiH7 (default)
   ```

9. When the build finishes, retrieve the direct APK URL:

   ```bash
   npx eas-cli@latest build:view <BUILD_ID> --json
   ```

   The direct APK URL is in:

   ```text
   artifacts.buildUrl
   ```

10. Download or share the APK. Android may show a Play Protect warning for a sideloaded
    APK; use **Install anyway** only when the APK came from this trusted EAS build.

## Current Build

- **Latest build ID:** `48e1eda4-e5b4-4ad8-b98b-46e668b816cb`
- **Status:** Finished
- **Build page:** https://expo.dev/accounts/shiva_sk/projects/vbpay/builds/48e1eda4-e5b4-4ad8-b98b-46e668b816cb
- **Direct APK:** https://expo.dev/artifacts/eas/7QKbb_1loarJVaHSOujv8hAMgXl4N4ryx_klvaXKmoc.apk
- **Profile:** `preview`
- **Distribution:** Internal
- **Platform:** Android
- **Build type:** APK

## Credentials and Secrets

- **Do not add the Expo password to Git.**
- **Do not add an Expo access token to Git.**
- For automation, use an EAS token in a secure CI secret named `EXPO_TOKEN`.
- The local Expo login session is stored by EAS CLI outside the repository.
- The FastAPI `SARVAM_API_KEY` belongs on Render, not in the mobile APK or this guide.

## Troubleshooting

- If `eas` says the project is not configured, run:

  ```bash
  npx eas-cli@latest init --account shiva_sk --non-interactive
  ```

- If Expo Doctor reports a missing peer dependency, run:

  ```bash
  npx @expo/agent-cli install react-native-svg
  ```

- If EAS fails with Maven HTTP `429`, wait for Expo's dependency outage to clear and
  retry the build. This is an Expo/Maven service issue, not an app compile error.
