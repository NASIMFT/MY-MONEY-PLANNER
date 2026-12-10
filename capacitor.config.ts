import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nasim.mymoneyplanner',
  appName: 'My Money Planner V2',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    FirebaseAuthentication: {
      providers: ['google.com'],
      skipNativeAuth: true,
      authDomain: 'my-money-planner-d7a69.firebaseapp.com'
    }
  },
  // Google Sign-In SDK is an optional Swift package trait in the native iOS target.
  ios: {
    contentInset: 'automatic'
  },
  // Required by @capacitor-firebase/authentication v9 for native Google Sign-In.
  // Keep this block in sync with the plugin's current SPM configuration.
  experimental: {
    ios: {
      spm: {
        swiftToolsVersion: '6.1',
        packageTraits: {
          '@capacitor-firebase/authentication': ['Google']
        }
      }
    }
  }
};

export default config;
