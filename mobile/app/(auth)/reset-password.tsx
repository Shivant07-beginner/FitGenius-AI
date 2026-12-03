import { useState } from 'react';
import { Alert, Pressable, Text, View, StyleSheet } from 'react-native';
import { router } from 'expo-router';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

import {
  AuthFrame,
  AuthField,
  AuthButton,
  AuthMessage,
} from '@/components/auth/AuthUI';

export default function ResetPasswordScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState('');

  const handleReset = () => {
    setError('');

    if (!token.trim() || !password || !confirmPassword) {
      setError('Please complete all fields.');
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError('Password must contain 8–72 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    Alert.alert(
      'Reset UI ready',
      'Password reset will be connected to the backend later.',
      [
        {
          text: 'OK',
          onPress: () => router.replace('/(auth)/login'),
        },
      ],
    );
  };

  return (
    <AuthFrame>
      <View style={styles.heading}>
        <Text style={[styles.title, { color: c.text }]}>
          Create new password
        </Text>

        <Text style={[styles.subtitle, { color: c.textSecondary }]}>
          Choose a strong password to secure your account.
        </Text>
      </View>

      <AuthMessage message={error} />

      <AuthField
        label="RESET TOKEN"
        placeholder="Enter your recovery token"
        value={token}
        onChangeText={setToken}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <AuthField
        label="NEW PASSWORD"
        placeholder="Minimum 8 characters"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        rightAction={
          <Pressable onPress={() => setShowPassword(!showPassword)}>
            <Text style={[styles.toggle, { color: c.tint }]}>
              {showPassword ? 'HIDE' : 'SHOW'}
            </Text>
          </Pressable>
        }
      />

      <AuthField
        label="CONFIRM NEW PASSWORD"
        placeholder="Enter password again"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry={!showConfirm}
        autoCapitalize="none"
        rightAction={
          <Pressable onPress={() => setShowConfirm(!showConfirm)}>
            <Text style={[styles.toggle, { color: c.tint }]}>
              {showConfirm ? 'HIDE' : 'SHOW'}
            </Text>
          </Pressable>
        }
      />

      <AuthButton title="RESET PASSWORD" onPress={handleReset} />
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  heading: {
    marginBottom: 28,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
  },
  toggle: {
    fontSize: 10,
    fontWeight: '900',
  },
});