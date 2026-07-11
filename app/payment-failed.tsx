import { useEffect, useRef } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const getSingleValue = (value: string | string[] | undefined) => {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
};

export default function PaymentFailedScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ reason?: string | string[]; payment_id?: string | string[] }>();
  const hasHandledRef = useRef(false);

  useEffect(() => {
    if (hasHandledRef.current) {
      return;
    }

    hasHandledRef.current = true;

    const timer = setTimeout(() => {
      if (router.canGoBack()) {
        router.back();
        return;
      }

      router.replace('/');
    }, 800);

    return () => clearTimeout(timer);
  }, [router]);

  const reason = getSingleValue(params.reason) || 'Payment could not be completed.';

  return (
    <LinearGradient colors={['#7f1d1d', '#450a0a', '#1f0a0a']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <View style={{ alignItems: 'center', maxWidth: 360, width: '100%' }}>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(248, 113, 113, 0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
          <Text style={{ fontSize: 42 }}>!</Text>
        </View>
        <Text style={{ fontSize: 32, fontWeight: '900', color: '#fecaca', textAlign: 'center' }}>
          Payment failed
        </Text>
        <Text style={{ color: 'rgba(254, 202, 202, 0.9)', textAlign: 'center', marginTop: 12, fontSize: 16, lineHeight: 22 }}>
          {reason}
        </Text>
        <ActivityIndicator color="#fecaca" style={{ marginTop: 24 }} />
        <Text style={{ color: 'rgba(254, 202, 202, 0.75)', marginTop: 12, fontSize: 12 }}>
          Returning to the game...
        </Text>
      </View>
    </LinearGradient>
  );
}