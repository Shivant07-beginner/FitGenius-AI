# FitGenius Mobile

This is the cleaned Expo React Native mobile project. Generated folders and `node_modules`
were intentionally excluded from this ZIP.

## API connection already configured

The app points to:

`http://10.121.115.222:5000/api/v1`

This is the PC LAN address supplied for your physical Android phone. If your PC receives
a different Wi-Fi IPv4 address later, update `EXPO_PUBLIC_API_URL` in `.env`.

## Run it

1. Keep the FitGenius backend running in a separate terminal (`npm run dev` inside `server`).
2. Open this `mobile` folder in PowerShell.
3. Run `npm install` once.
4. Run `npx expo start --clear`.
5. Scan the new QR code with Expo Go. Keep the phone and PC on the same Wi-Fi.

## Registration contract

The app sends `POST /auth/register` with `{ name, email, password }`.
Name must be 2–80 characters, email must be valid, and password must be 8–72 characters.
After registration, the app returns to the login screen, matching the current backend response
(which creates the user but does not issue an access token during registration).
