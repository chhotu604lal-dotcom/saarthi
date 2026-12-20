import React from 'react';
import ReactDOM from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { initNativeAndroid } from './services/nativeAndroidBridge';

if (Capacitor.isNativePlatform()) {
  initNativeAndroid();
} else if ('serviceWorker' in navigator) {
  registerSW({ immediate: true });
}

// Google Maps Platform Quota Defense Global Event Listeners
(window as any).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  window.dispatchEvent(new CustomEvent('gmp-invalid-key'));
};

const origError = console.error;
console.error = (...args: unknown[]) => {
  origError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
  if (msg.includes('InvalidKeyMapError') || msg.includes('ApiNotActivatedMapError')) {
    window.dispatchEvent(new CustomEvent('gmp-invalid-key'));
  }
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
