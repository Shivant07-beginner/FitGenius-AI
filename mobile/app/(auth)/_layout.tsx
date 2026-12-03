import { Stack } from 'expo-router';

export default function AuthLayout() {
  // Expo Router automatically discovers login, register and password routes
  // from this (auth) directory. Keep this nested navigator group-only.
  return <Stack screenOptions={{ headerShown: false }} />;
}
