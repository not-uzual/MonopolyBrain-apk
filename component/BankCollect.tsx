import { useState } from 'react';
import { View, Text, TextInput, Pressable, Modal, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Picker } from '@react-native-picker/picker';

interface Player {
  id: number;
  name: string;
  balance: number;
}

interface BankCollectProps {
  players: Player[];
  onClose: () => void;
  updatePlayerBalance: (playerId: number, newBalance: number) => void;
}

export default function BankCollect({ players, onClose, updatePlayerBalance }: BankCollectProps) {
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [amount, setAmount] = useState('');
  const [currencySelected, setCurrencySelected] = useState(false);
  const [showCurrencyError, setShowCurrencyError] = useState(false);

  const formatBalance = (balance: number) => {
    if (balance >= 1000000) {
      return `$ ${(balance / 1000000).toFixed(2)} Million`;
    } else if (balance >= 1000) {
      return `$ ${(balance / 1000).toFixed(2)} K`;
    }
    return `$ ${balance}`;
  };

  const handleBankCollect = () => {
    if (!currencySelected) {
      setShowCurrencyError(true);
      return;
    }

    const collectAmount = Number(amount);
    const player = players.find(p => p.id === parseInt(selectedPlayer));

    if (player && collectAmount > 0 && !isNaN(collectAmount) && player.balance >= collectAmount) {
      updatePlayerBalance(player.id, player.balance - collectAmount);
      onClose();
    }
  };

  const multiplyAmount = (multiplier: number) => {
    const currentAmount = parseFloat(amount) || 0;
    setAmount((currentAmount * multiplier).toString());
    setCurrencySelected(true);
    setShowCurrencyError(false);
  };

  const quickActions = [
    { label: 'Income Tax', amount: '2000000' },
    { label: 'Street Repairs', amount: '40000' },
    { label: 'Poor Tax', amount: '15000' },
    { label: 'Hospital', amount: '100000' }
  ];

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <View style={{ width: '100%', maxWidth: 448, maxHeight: '90%' }}>
          <LinearGradient
            colors={['#047857', '#065f46']}
            style={{ borderRadius: 16, padding: 24, borderWidth: 4, borderColor: 'rgba(234, 179, 8, 0.3)', minHeight: 400 }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
              <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#fde047', flex: 1, paddingRight: 16 }}>Bank Collects from Player</Text>
              <Pressable onPress={onClose} style={{ padding: 4 }}>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 28, lineHeight: 28 }}>✕</Text>
              </Pressable>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>

            <View>
              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>Select Player</Text>
                <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 2, borderColor: 'rgba(234, 179, 8, 0.5)', borderRadius: 8, overflow: 'hidden' }}>
                  <Picker
                    selectedValue={selectedPlayer}
                    onValueChange={(itemValue) => setSelectedPlayer(itemValue)}
                    style={{ color: 'white' }}
                  >
                    <Picker.Item label="Choose player" value="" />
                    {players.map(player => (
                      <Picker.Item
                        key={player.id}
                        label={`${player.name} (${formatBalance(player.balance)})`}
                        value={player.id.toString()}
                      />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>Amount</Text>
                <TextInput
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  placeholder="Enter amount"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  style={{ width: '100%', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 2, borderColor: 'rgba(234, 179, 8, 0.5)', borderRadius: 8, color: 'white' }}
                />
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>Currency</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Pressable
                    onPress={() => multiplyAmount(1000)}
                    style={{ flex: 1, backgroundColor: 'rgba(234, 179, 8, 0.2)', paddingVertical: 12, borderRadius: 8, alignItems: 'center' }}
                  >
                    <Text style={{ color: '#fde047', fontWeight: 'bold' }}>Thousand</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => multiplyAmount(1000000)}
                    style={{ flex: 1, backgroundColor: 'rgba(234, 179, 8, 0.2)', paddingVertical: 12, borderRadius: 8, alignItems: 'center' }}
                  >
                    <Text style={{ color: '#fde047', fontWeight: 'bold' }}>Million</Text>
                  </Pressable>
                </View>
                {showCurrencyError && (
                  <Text style={{ color: '#f87171', fontSize: 14, marginTop: 4 }}>
                    Select currency
                  </Text>
                )}
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>Quick Actions</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {quickActions.map((action, index) => (
                    <Pressable
                      key={index}
                      onPress={() => setAmount(action.amount)}
                      style={{ backgroundColor: 'rgba(220, 38, 38, 0.5)', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, width: '48%' }}
                    >
                      <Text style={{ color: 'white', fontSize: 14 }}>{action.label}</Text>
                      <Text style={{ color: '#fde047', fontWeight: 'bold', fontSize: 12 }}>
                        {formatBalance(parseInt(action.amount))}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <LinearGradient
                colors={['#ef4444', '#dc2626']}
                style={{ borderRadius: 12, overflow: 'hidden', marginTop: 8 }}
              >
                <Pressable
                  onPress={handleBankCollect}
                  style={{ width: '100%', paddingVertical: 16, alignItems: 'center' }}
                >
                  <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
                    COLLECT FROM PLAYER
                  </Text>
                </Pressable>
              </LinearGradient>
            </View>
          </ScrollView>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}
