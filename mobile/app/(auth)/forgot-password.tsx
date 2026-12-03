import { useState } from 'react';
import { Alert, Text, View, StyleSheet } from 'react-native';
import { router } from 'expo-router';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import {
  AuthFrame,
  AuthField,
  AuthButton,
  AuthLink,
} from '@/components/auth/AuthUI';

export default function ForgotPasswordScreen() {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  const [email, setEmail] = useState('');

  const handleSubmit = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    Alert.alert(
      'Recovery UI ready',
      'Password recovery will be connected to the backend later.',
    );
  };

  return (
    <AuthFrame>
      <View style={styles.heading}>
        <Text style={styles.icon}>?</Text>
        <Text style={[styles.title, { color: c.text }]}>
          Forgot password?
        </Text>
        <Text style={[styles.subtitle, { color: c.textSecondary }]}>
          Enter your registered email address to begin account recovery.
        </Text>
      </View>

      <AuthField
        label="EMAIL ADDRESS"
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <AuthButton title="CONTINUE" onPress={handleSubmit} />

      <View style={styles.bottom}>
        <AuthLink
          title="Back to sign in"
          onPress={() => router.replace('/(auth)/login')}
        />
      </View>
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  heading: {
    marginBottom: 30,
  },
  icon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: '#75A943',
    color: '#17251B',
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 30,
    fontWeight: '900',
    overflow: 'hidden',
    marginBottom: 22,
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
  bottom: {
    alignItems: 'center',
    marginTop: 25,
  },
});