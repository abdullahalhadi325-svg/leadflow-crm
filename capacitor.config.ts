import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.abdullahalhadi.leadflow',
  appName: 'LeadFlow CRM',
  webDir: 'dist',
  backgroundColor: '#232326',
  android: {
    backgroundColor: '#232326',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#232326',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
  },
};

export default config;
