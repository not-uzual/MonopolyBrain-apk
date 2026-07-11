import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface Player {
  name: string;
  cardNumber: string;
  balance: number;
  color: readonly [string, string, ...string[]];
}

interface CreditCardProps {
  player: Player;
}

export default function CreditCard({ player }: CreditCardProps) {
  const formatCardNumber = (number: string) => {
    return number.match(/.{1,4}/g)?.join(' ') || number;
  };

  const formatBalance = (balance: number) => {
    if (balance >= 1000000) {
      return `$ ${(balance / 1000000).toFixed(2)} Million`;
    } else if (balance >= 1000) {
      return `$ ${(balance / 1000).toFixed(2)} K`;
    }
    return `$ ${balance}`;
  };

  return (
    <LinearGradient
      colors={player.color as readonly [string, string, ...string[]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ 
        borderRadius: 12, 
        padding: 24, 
        borderWidth: 4, 
        borderColor: 'rgba(255,255,255,0.2)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 25,
        elevation: 10
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: 'bold' }}>MONOPOLY BANK</Text>
        <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 24, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ backgroundColor: '#facc15', borderRadius: 16, width: 32, height: 32 }} />
        </View>
      </View>

      <View style={{ marginBottom: 24 }}>
        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 4 }}>Card Number</Text>
        <Text style={{ color: 'white', fontFamily: 'monospace', fontSize: 18, letterSpacing: 2 }}>
          {formatCardNumber(player.cardNumber)}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View>
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 4 }}>Card Holder</Text>
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>{player.name}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 4 }}>Balance</Text>
          <Text style={{ color: '#fde047', fontWeight: '900', fontSize: 24 }}>
            {formatBalance(player.balance)}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}
