
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { tokenStorage } from '@/storage/tokenStorage';

export default function Index() {
  const scheme = useColorScheme();
  const colors = Colors[scheme];

  const [destination, setDestination] = useState<
    '/(tabs)' | '/(auth)/login' | null
  >(null);

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      try {
        const token = await tokenStorage.getAccessToken();

        if (mounted) {
          setDestination(token ? '/(tabs)' : '/(auth)/login');
        }
      } catch {
        if (mounted) {
          setDestination('/(auth)/login');
        }
      }
    };

    void checkSession();

    return () => {
      mounted = false;
    };
  }, []);

  if (!destination) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return <Redirect href={destination} />;
}
