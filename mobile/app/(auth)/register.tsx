import { useState } from 'react';
import {
  Pressable,
  Text,
  View,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/hooks/useAuth';

import {
  AuthFrame,
  AuthField,
  AuthButton,
  AuthLink,
  AuthMessage,
} from '@/components/auth/AuthUI';

export default function RegisterScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    setError('');

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please complete all fields.');
      return;
    }

    if (name.trim().length < 2) {
      setError('Name must contain at least 2 characters.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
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

    try {
      setLoading(true);

      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      router.replace('/(auth)/login');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create your account. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFrame>
      <View style={styles.heading}>
        <Text style={[styles.title, { color: c.text }]}>
          Create account
        </Text>
        <Text style={[styles.subtitle, { color: c.textSecondary }]}>
          Start building a stronger version of yourself.
        </Text>
      </View>

      <AuthMessage message={error} />

      <AuthField
        label="FULL NAME"
        placeholder="Your name"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        autoComplete="name"
      />

      <AuthField
        label="EMAIL ADDRESS"
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
      />

      <AuthField
        label="PASSWORD"
        placeholder="Minimum 8 characters"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        autoComplete="new-password"
        rightAction={
          <Pressable onPress={() => setShowPassword(!showPassword)}>
            <Text style={[styles.toggle, { color: c.tint }]}>
              {showPassword ? 'HIDE' : 'SHOW'}
            </Text>
          </Pressable>
        }
      />

      <AuthField
        label="CONFIRM PASSWORD"
        placeholder="Enter password again"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry={!showConfirmPassword}
        autoCapitalize="none"
        autoComplete="new-password"
        rightAction={
          <Pressable
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            <Text style={[styles.toggle, { color: c.tint }]}>
              {showConfirmPassword ? 'HIDE' : 'SHOW'}
            </Text>
          </Pressable>
        }
      />

      <AuthButton
        title="CREATE ACCOUNT"
        onPress={handleRegister}
        loading={loading}
      />

      <View style={styles.bottomRow}>
        <Text style={{ color: c.textSecondary, fontSize: 12 }}>
          Already have an account?{' '}
        </Text>
        <AuthLink
          title="Sign in"
          onPress={() => router.replace('/(auth)/login')}
        />
      </View>
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  heading: {
    marginBottom: 25,
  },
  title: {
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 9,
    lineHeight: 20,
  },
  toggle: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
  },
});