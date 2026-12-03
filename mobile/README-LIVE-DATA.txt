FitGenius Mobile - Live Dashboard Update

What changed:
- Home now reads live data from GET /fitness/dashboard.
- Progress now reads live data from GET /fitness/analytics.
- Added loading, retry/error, empty-history, and pull-to-refresh states.
- Removed hardcoded demo workout and progress metrics.
- Kept the existing authentication flow and physical-device API URL.

Install:
1. Replace your existing mobile folder with this mobile folder.
2. In the mobile folder run: npm install
3. Keep the backend running in a separate terminal with: npm run dev
4. Start Expo with: npx expo start --clear

API URL is configured in .env as http://10.121.115.222:5000/api/v1.
If your PC IP changes or you use another Wi-Fi network, update EXPO_PUBLIC_API_URL in .env.
