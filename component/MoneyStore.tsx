import { useState } from 'react';
import { View, Text, Pressable, Modal, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { initiatePayment } from '../utils/razorpay';

interface MoneyPackage {
  id: string;
  name: string;
  amount: number;
  price: number;
  popular?: boolean;
  emoji: string;
}

interface MoneyStoreProps {
  visible: boolean;
  onClose: () => void;
  playerName: string;
}

const MONEY_PACKAGES: MoneyPackage[] = [
  { id: 'starter', name: 'Starter Pack', amount: 1000000, price: 10, emoji: '💵' },
  { id: 'pro', name: 'Pro Pack', amount: 5000000, price: 40, emoji: '💰', popular: true },
  { id: 'elite', name: 'Elite Pack', amount: 10000000, price: 75, emoji: '💎' },
  { id: 'mega', name: 'Mega Pack', amount: 25000000, price: 150, emoji: '🏆' },
  { id: 'ultra', name: 'Ultra Pack', amount: 50000000, price: 250, emoji: '👑' },
  { id: 'legend', name: 'Legend Pack', amount: 100000000, price: 400, emoji: '🌟' },
];

export default function MoneyStore({ visible, onClose, playerName }: MoneyStoreProps) {
  const [processing, setProcessing] = useState(false);

  const formatMoney = (amount: number) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(0)}M`;
    }
    return `$${amount.toLocaleString()}`;
  };

  const handlePurchase = async (pkg: MoneyPackage) => {
    setProcessing(true);

    try {
      await initiatePayment(
        {
          amount: pkg.price,
          description: `${pkg.name} - ${formatMoney(pkg.amount)}`,
          playerName,
          gameMoneyAmount: pkg.amount, // Pass in-game money amount
        },
        (paymentId, gameMoneyAmount) => {
          setProcessing(false);
          console.log('Payment returned successfully:', paymentId, 'Money:', gameMoneyAmount);
          onClose();
        },
        (error) => {
          setProcessing(false);
          Alert.alert('Payment Failed', error);
        }
      );
    } catch (error) {
      setProcessing(false);
      Alert.alert('Error', 'Failed to initiate payment. Please try again.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)' }}>
        <View style={{ flex: 1, marginTop: 80, backgroundColor: '#064e3b', borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
          <LinearGradient
            colors={['#047857', '#065f46', '#064e3b']}
            style={{ flex: 1, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 24 }}
          >
            {/* Header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 24 }}>
              <View>
                <Text style={{ fontSize: 32, fontWeight: '900', color: '#eab308' }}>
                  💰 Money Store
                </Text>
                <Text style={{ color: 'rgba(253, 224, 71, 0.8)', marginTop: 4 }}>
                  Buy in-game money
                </Text>
              </View>
              <Pressable onPress={onClose}>
                <Text style={{ fontSize: 40, color: '#ef4444' }}>✕</Text>
              </Pressable>
            </View>

            {/* Packages */}
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
              showsVerticalScrollIndicator={false}
            >
              {MONEY_PACKAGES.map((pkg) => (
                <View key={pkg.id} style={{ marginBottom: 16 }}>
                  <LinearGradient
                    colors={pkg.popular ? ['#eab308', '#ca8a04'] : ['rgba(234, 179, 8, 0.2)', 'rgba(202, 138, 4, 0.2)']}
                    style={{ borderRadius: 16, borderWidth: pkg.popular ? 4 : 2, borderColor: pkg.popular ? '#fde047' : 'rgba(234, 179, 8, 0.3)', overflow: 'hidden' }}
                  >
                    <View style={{ padding: 20 }}>
                      {pkg.popular && (
                        <View style={{ position: 'absolute', top: 12, right: 12, backgroundColor: '#ef4444', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 }}>
                          <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>POPULAR</Text>
                        </View>
                      )}
                      
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                        <Text style={{ fontSize: 48, marginRight: 12 }}>{pkg.emoji}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 24, fontWeight: 'bold', color: pkg.popular ? 'black' : '#fde047' }}>
                            {pkg.name}
                          </Text>
                          <Text style={{ fontSize: 32, fontWeight: '900', color: pkg.popular ? 'black' : '#eab308', marginTop: 4 }}>
                            {formatMoney(pkg.amount)}
                          </Text>
                        </View>
                      </View>

                      <LinearGradient
                        colors={pkg.popular ? ['#16a34a', '#15803d'] : ['#22c55e', '#16a34a']}
                        style={{ borderRadius: 12, overflow: 'hidden', marginTop: 8 }}
                      >
                        <Pressable
                          onPress={() => handlePurchase(pkg)}
                          disabled={processing}
                          style={{ paddingVertical: 16, alignItems: 'center', opacity: processing ? 0.6 : 1 }}
                        >
                          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>
                            Buy for ₹{pkg.price}
                          </Text>
                        </Pressable>
                      </LinearGradient>
                    </View>
                  </LinearGradient>
                </View>
              ))}
            </ScrollView>

            {/* Test Mode Notice */}
            <View style={{ backgroundColor: 'rgba(251, 191, 36, 0.2)', padding: 16, marginHorizontal: 16, marginBottom: 16, borderRadius: 12, borderWidth: 2, borderColor: 'rgba(251, 191, 36, 0.3)' }}>
              <Text style={{ color: '#fbbf24', fontSize: 12, textAlign: 'center', fontWeight: 'bold' }}>
                Payments run through the standalone checkout flow and return by deep link
              </Text>
            </View>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}
