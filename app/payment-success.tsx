import { useEffect, useRef } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { publishPaymentSuccess } from '../utils/paymentEvents';

const getSingleValue = (value: string | string[] | undefined) => {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
};

export default function PaymentSuccessScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ payment_id?: string | string[]; amount?: string | string[]; game_money?: string | string[] }>();
  const hasHandledRef = useRef(false);

  useEffect(() => {
    const paymentId = getSingleValue(params.payment_id) || '';
    const amount = Number(getSingleValue(params.amount) || '0');
    const gameMoney = Number(getSingleValue(params.game_money) || '0');

    if (!paymentId || hasHandledRef.current) {
      return;
    }

    hasHandledRef.current = true;
    publishPaymentSuccess({
      paymentId,
      amount,
      gameMoney,
      createdAt: Date.now(),
    });

    const timer = setTimeout(() => {
      if (router.canGoBack()) {
        router.back();
        return;
      }

      router.replace('/');
    }, 500);

    return () => clearTimeout(timer);
  }, [params.amount, params.game_money, params.payment_id, router]);

  return (
    <LinearGradient colors={['#166534', '#14532d', '#052e16']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <View style={{ alignItems: 'center', maxWidth: 360, width: '100%' }}>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(34, 197, 94, 0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
          <Text style={{ fontSize: 44 }}>✓</Text>
        </View>
        <Text style={{ fontSize: 32, fontWeight: '900', color: '#fde047', textAlign: 'center' }}>
          Payment verified
        </Text>
        <Text style={{ color: 'rgba(253, 224, 71, 0.85)', textAlign: 'center', marginTop: 12, fontSize: 16, lineHeight: 22 }}>
          Returning to the game and applying your balance update.
        </Text>
        <ActivityIndicator color="#fde047" style={{ marginTop: 24 }} />
      </View>
    </LinearGradient>
  );
}