import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tbiz.app',
  appName: 'T-Biz',
  webDir: 'dist',
  android: {
    // Automatically respect system bars & display cutouts on Android 15+ (edge-to-edge)
    adjustMarginsForEdgeToEdge: 'auto',
  },
};

export default config;
