import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Geolocation } from '@capacitor/geolocation';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

const DEFAULT_NATIVE_API_ORIGIN =
  'https://ais-pre-kkc6twhbnq5sw2pkoxasul-389397153647.asia-southeast1.run.app';

let bridgeInitialized = false;

export function isNativeAndroidApp(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export function getNativeApiOrigin(): string {
  const configured = ((import.meta as any).env?.VITE_API_BASE_URL || '').trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return DEFAULT_NATIVE_API_ORIGIN;
}

export function resolveWebSocketUrl(wsPath: string): string {
  const normalizedPath = wsPath.startsWith('/') ? wsPath : `/${wsPath}`;
  if (Capacitor.isNativePlatform()) {
    const origin = getNativeApiOrigin();
    const wsOrigin = origin.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');
    return `${wsOrigin}${normalizedPath}`;
  }
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const protocol = isHttps ? 'wss:' : 'ws:';
  const host = typeof window !== 'undefined' ? window.location.host : 'localhost:3000';
  return `${protocol}//${host}${normalizedPath}`;
}

export async function triggerNativeHaptic(style: 'light' | 'medium' | 'heavy' = 'medium'): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const map: Record<typeof style, ImpactStyle> = {
      light: ImpactStyle.Light,
      medium: ImpactStyle.Medium,
      heavy: ImpactStyle.Heavy
    };
    await Haptics.impact({ style: map[style] });
    return true;
  } catch {
    return false;
  }
}

export async function getNativeGpsCoords(): Promise<{ lat: number; lng: number } | null> {
  if (!Capacitor.isNativePlatform()) return null;
  try {
    const perm = await Geolocation.requestPermissions();
    if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
      return null;
    }
    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 10000
    });
    return { lat: pos.coords.latitude, lng: pos.coords.longitude };
  } catch {
    return null;
  }
}

function installNativeApiFetchBridge(): void {
  if (typeof window === 'undefined' || typeof window.fetch !== 'function') return;
  const originalFetch = window.fetch.bind(window);
  const apiOrigin = getNativeApiOrigin();

  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === 'string' && input.startsWith('/api/')) {
      return originalFetch(`${apiOrigin}${input}`, init);
    }
    if (input instanceof Request && input.url.startsWith(`${window.location.origin}/api/`)) {
      const pathAndQuery = input.url.slice(window.location.origin.length);
      return originalFetch(new Request(`${apiOrigin}${pathAndQuery}`, input), init);
    }
    return originalFetch(input, init);
  };
}

export function initNativeAndroid(): void {
  if (bridgeInitialized || !Capacitor.isNativePlatform()) return;
  bridgeInitialized = true;

  // Ensure relative /api/* calls resolve to the live Saarthi backend from inside the native APK
  installNativeApiFetchBridge();

  // Configure native Android Status Bar & Splash Screen
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  StatusBar.setBackgroundColor({ color: '#0F172A' }).catch(() => {});
  SplashScreen.hide().catch(() => {});

  // Handle Android hardware / gesture back button cleanly
  CapApp.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack && window.history.length > 1) {
      window.history.back();
    } else {
      CapApp.minimizeApp().catch(() => CapApp.exitApp());
    }
  }).catch(() => {});
}
