import React, { ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

type AuthFrameProps = {
  children: ReactNode;
};

export function AuthFrame({ children }: AuthFrameProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          <View style={styles.brand}>
            <View style={[styles.logo, { backgroundColor: c.accent }]}>
              <Text style={styles.logoText}>FG</Text>
            </View>

            <Text style={[styles.brandName, { color: c.text }]}>
              FITGENIUS<Text style={{ color: c.accent }}> AI</Text>
            </Text>
            <Text style={[styles.brandTagline, { color: c.textSecondary }]}>
              TRAIN SMARTER. LIVE STRONGER.
            </Text>
          </View>

          {children}

          <Text style={[styles.footer, { color: c.textSecondary }]}>
            BUILT FOR YOUR NEXT LEVEL
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

type AuthFieldProps = TextInputProps & {
  label: string;
  rightAction?: ReactNode;
};

export function AuthField({
  label,
  rightAction,
  style,
  ...inputProps
}: AuthFieldProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  return (
    <View style={styles.fieldContainer}>
      <Text style={[styles.label, { color: c.text }]}>
        {label}
      </Text>

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: c.surface,
            borderColor: c.border,
          },
        ]}
      >
        <TextInput
          placeholderTextColor={c.textSecondary}
          selectionColor={c.accent}
          style={[styles.input, { color: c.text }, style]}
          {...inputProps}
        />

        {rightAction}
      </View>
    </View>
  );
}

type AuthButtonProps = {
  title: string;
  onPress: () => void;
  loading?: boolean;
};

export function AuthButton({
  title,
  onPress,
  loading = false,
}: AuthButtonProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  return (
    <Pressable
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: c.accent,
          opacity: loading ? 0.65 : pressed ? 0.8 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#17251B" />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </Pressable>
  );
}

export function AuthLink({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Text style={[styles.link, { color: c.tint }]}>{title}</Text>
    </Pressable>
  );
}

export function AuthMessage({ message }: { message: string }) {
  const scheme = useColorScheme();
  const c = Colors[scheme];

  if (!message) return null;

  return (
    <View
      style={[
        styles.message,
        {
          backgroundColor: c.danger + '18',
          borderColor: c.danger,
        },
      ]}
    >
      <Text style={{ color: c.danger, fontSize: 13 }}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingTop: 55,
    paddingBottom: 25,
  },
  brand: {
    alignItems: 'center',
    marginBottom: 38,
  },
  logo: {
    width: 65,
    height: 65,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  logoText: {
    color: '#17251B',
    fontSize: 22,
    fontWeight: '900',
  },
  brandName: {
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: 1,
  },
  brandTagline: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 7,
  },
  footer: {
    textAlign: 'center',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 35,
  },
  fieldContainer: {
    marginBottom: 18,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 9,
  },
  inputWrapper: {
    minHeight: 55,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  input: {
    flex: 1,
    minHeight: 53,
    fontSize: 14,
  },
  button: {
    minHeight: 55,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#17251B',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  link: {
    fontSize: 12,
    fontWeight: '800',
  },
  message: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
});