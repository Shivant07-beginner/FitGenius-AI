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

export default function LoginScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setLoading(true);

      await login({
        email: email.trim().toLowerCase(),
        password,
      });

      router.replace('/(tabs)');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to login. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFrame>
      <View style={styles.heading}>
        <Text style={[styles.title, { color: c.text }]}>
          Welcome back
        </Text>
        <Text style={[styles.subtitle, { color: c.textSecondary }]}>
          Your next level starts with one login.
        </Text>
      </View>

      <AuthMessage message={error} />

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
        placeholder="Enter your password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        autoComplete="current-password"
        rightAction={
          <Pressable onPress={() => setShowPassword(!showPassword)}>
            <Text style={[styles.toggle, { color: c.tint }]}>
              {showPassword ? 'HIDE' : 'SHOW'}
            </Text>
          </Pressable>
        }
      />

      <View style={styles.forgotRow}>
        <AuthLink
          title="Forgot password?"
          onPress={() => router.push('/(auth)/forgot-password')}
        />
      </View>

      <AuthButton
        title="SIGN IN"
        onPress={handleLogin}
        loading={loading}
      />

      <View style={styles.bottomRow}>
        <Text style={{ color: c.textSecondary, fontSize: 12 }}>
          New to FitGenius?{' '}
        </Text>
        <AuthLink
          title="Create account"
          onPress={() => router.push('/(auth)/register')}
        />
      </View>
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  heading: {
    marginBottom: 28,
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
  forgotRow: {
    alignItems: 'flex-end',
    marginTop: -3,
    marginBottom: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
  },
});