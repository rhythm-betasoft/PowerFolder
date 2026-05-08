import type { CapacitorConfig } from '@capacitor/cli';
import * as dotenv from 'dotenv';
dotenv.config();

const config: CapacitorConfig = {
  appId: process.env.VITE_PACKAGE,
  appName: process.env.VITE_APPNAME ,
  webDir: 'dist',
};

export default config;