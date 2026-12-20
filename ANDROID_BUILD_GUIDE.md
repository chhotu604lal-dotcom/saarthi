# Building Saarthi as a Standalone Android App (APK / AAB)

Saarthi is now configured as a real **Capacitor Native Android Studio project** in `/android` (`appId: in.saarthi.app`). This produces a genuine installable Android `.apk` / `.aab` — **not** a Chrome-saved website shortcut.

## Option 1: One-Click Cloud APK Build (No Android Studio Needed)
1. Push/sync this project to GitHub.
2. Add optional repository secrets in **GitHub → Settings → Secrets and variables → Actions**:
   - `VITE_GOOGLE_MAPS_API_KEY` (your restricted Google Maps API key)
   - `VITE_API_BASE_URL` (your deployed Saarthi backend URL, e.g. `https://...run.app`)
3. Open **GitHub → Actions → Build Saarthi Android APK → Run workflow**.
4. Download `Saarthi-debug-apk` (`app-debug.apk`) and install it directly on your Android phone.

## Option 2: Build Locally in Android Studio
1. Sync your latest web build into the Android project:
   ```bash
   npm run android:sync
   ```
2. Open the native Android project:
   ```bash
   npm run android:open
   ```
3. In Android Studio:
   - **Debug APK (testing):** `Build → Build Bundle(s) / APK(s) → Build APK(s)`
   - **Play Store AAB (release):** `Build → Generate Signed Bundle / APK`

## Native Android Capabilities Included
- Package ID: `in.saarthi.app`, App Name: `Saarthi`
- Real Android permissions: GPS Location, Camera, Microphone / Record Audio, Haptics/Vibration, Notifications, Media/Storage
- Hardware Back Button handling & native dark Status Bar / Splash Screen
- Automatic backend routing for `/api/*`, Live Voice WebSocket (`/api/live-voice`), and Worker Tracking WebSocket (`/api/tracking-ws`)
