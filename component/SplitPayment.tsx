import { useState } from 'react';
import { View, Text, TextInput, Pressable, Modal, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Picker } from '@react-native-picker/picker';

interface Player {
  id: number;
  name: string;
  balance: number;
}

interface SplitPaymentProps {
  players: Player[];
  onClose: () => void;
  updatePlayerBalance: (playerId: number, newBalance: number) => void;
}

export default function SplitPayment({ players, onClose, updatePlayerBalance }: SplitPaymentProps) {
  const [selectedFromPlayers, setSelectedFromPlayers] = useState<number[]>([]);
  const [selectedToPlayers, setSelectedToPlayers] = useState<number[]>([]);
  const [totalAmount, setTotalAmount] = useState('');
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

  const handleSplitPayment = () => {
    const amount = Number(totalAmount);

    if (!currencySelected) {
      setShowCurrencyError(true);
      return;
    }

    if (selectedFromPlayers.length === 0 || selectedToPlayers.length === 0 || amount <= 0 || isNaN(amount)) {
      return;
    }

    const amountPerPlayer = amount / selectedFromPlayers.length;

    // Check if all players have enough balance
    const allCanPay = selectedFromPlayers.every(playerId => {
      const player = players.find(p => p.id === playerId);
      return player && player.balance >= amountPerPlayer;
    });

    if (!allCanPay) {
      Alert.alert('Insufficient Balance', 'One or more players do not have enough balance!');
      return;
    }

    // Deduct from all selected players
    selectedFromPlayers.forEach(playerId => {
      const player = players.find(p => p.id === playerId);
      if (player) {
        updatePlayerBalance(player.id, player.balance - amountPerPlayer);
      }
    });

    // Add to all recipient players
    const amountPerRecipient = amount / selectedToPlayers.length;
    selectedToPlayers.forEach(toPlayerId => {
      const player = players.find(p => p.id === toPlayerId);
      if (player) {
        updatePlayerBalance(player.id, player.balance + amountPerRecipient);
      }
    });
    
    onClose();
  };

  const togglePlayerSelection = (playerId: number) => {
    if (selectedFromPlayers.includes(playerId)) {
      setSelectedFromPlayers(selectedFromPlayers.filter(id => id !== playerId));
    } else {
      setSelectedFromPlayers([...selectedFromPlayers, playerId]);
    }
  };

  const toggleToPlayerSelection = (playerId: number) => {
    if (selectedToPlayers.includes(playerId)) {
      setSelectedToPlayers(selectedToPlayers.filter(id => id !== playerId));
    } else {
      setSelectedToPlayers([...selectedToPlayers, playerId]);
    }
  };

  const multiplyAmount = (multiplier: number) => {
    const currentAmount = parseFloat(totalAmount) || 0;
    setTotalAmount((currentAmount * multiplier).toString());
    setCurrencySelected(true);
    setShowCurrencyError(false);
  };

  const amountPerPlayer = selectedFromPlayers.length > 0 
    ? (Number(totalAmount) / selectedFromPlayers.length).toFixed(2) 
    : '0';

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 40, paddingHorizontal: 16, paddingBottom: 16 }}>
        <View style={{ width: '100%', maxWidth: 448, maxHeight: '90%' }}>
          <LinearGradient
            colors={['#047857', '#065f46']}
            style={{ borderRadius: 16, padding: 24, borderWidth: 4, borderColor: 'rgba(234, 179, 8, 0.3)', minHeight: 400 }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#5eead4', flex: 1, paddingRight: 16 }}>Split Payment</Text>
              <Pressable onPress={onClose} style={{ padding: 4 }}>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 28, lineHeight: 28 }}>✕</Text>
              </Pressable>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
            <View>
              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>To Players (Select Multiple)</Text>
                <ScrollView 
                  style={{ maxHeight: 192, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: 8 }}
                  showsVerticalScrollIndicator={false}
                  nestedScrollEnabled={true}
                >
                  {players.filter(p => !selectedFromPlayers.includes(p.id)).map(player => (
                    <Pressable
                      key={player.id}
                      onPress={() => toggleToPlayerSelection(player.id)}
                      style={{ 
                        flexDirection: 'row', 
                        alignItems: 'center', 
                        paddingVertical: 8,
                        paddingHorizontal: 8,
                        marginBottom: 4,
                        borderRadius: 8,
                        backgroundColor: selectedToPlayers.includes(player.id) ? 'rgba(94, 234, 212, 0.2)' : 'transparent'
                      }}
                    >
                      <View style={{
                        width: 20,
                        height: 20,
                        borderRadius: 4,
                        borderWidth: 2,
                        borderColor: '#5eead4',
                        marginRight: 12,
                        backgroundColor: selectedToPlayers.includes(player.id) ? '#5eead4' : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {selectedToPlayers.includes(player.id) && (
                          <Text style={{ color: '#047857', fontSize: 12, fontWeight: 'bold' }}>✓</Text>
                        )}
                      </View>
                      <Text style={{ color: 'white', flex: 1 }}>
                        {player.name} ({formatBalance(player.balance)})
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>From Players (Select Multiple)</Text>
                <ScrollView 
                  style={{ maxHeight: 192, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: 8 }}
                  nestedScrollEnabled={true}
                  showsVerticalScrollIndicator={false}
                >
                  {players.filter(p => !selectedToPlayers.includes(p.id)).map(player => (
                      <Pressable
                        key={player.id}
                        onPress={() => togglePlayerSelection(player.id)}
                        style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8, marginBottom: 8, borderWidth: 2, backgroundColor: selectedFromPlayers.includes(player.id) ? 'rgba(59, 130, 246, 0.3)' : 'rgba(255,255,255,0.1)', borderColor: selectedFromPlayers.includes(player.id) ? '#60a5fa' : 'transparent' }}
                      >
                        <View style={{ width: 20, height: 20, borderRadius: 4, marginRight: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: selectedFromPlayers.includes(player.id) ? '#3b82f6' : 'rgba(255,255,255,0.1)', borderColor: selectedFromPlayers.includes(player.id) ? '#60a5fa' : 'rgba(255,255,255,0.3)' }}>
                          {selectedFromPlayers.includes(player.id) && (
                            <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>✓</Text>
                          )}
                        </View>
                        <Text style={{ color: 'white' }}>
                          {player.name} ({formatBalance(player.balance)})
                        </Text>
                      </Pressable>
                    ))}
                </ScrollView>
                {selectedFromPlayers.length > 0 && (
                  <Text style={{ color: '#5eead4', fontSize: 14, marginTop: 8 }}>
                    {selectedFromPlayers.length} player(s) selected
                  </Text>
                )}
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>Total Amount</Text>
                <TextInput
                  value={totalAmount}
                  onChangeText={setTotalAmount}
                  keyboardType="numeric"
                  placeholder="Enter total amount"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  style={{ width: '100%', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 2, borderColor: 'rgba(234, 179, 8, 0.5)', borderRadius: 8, color: 'white' }}
                />
                {selectedFromPlayers.length > 0 && totalAmount && (
                  <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 8 }}>
                    Each player pays: {formatBalance(parseFloat(amountPerPlayer))}
                  </Text>
                )}
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>Currency</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Pressable
                    onPress={() => multiplyAmount(1000)}
                    style={{ flex: 1, backgroundColor: 'rgba(20, 184, 166, 0.2)', paddingVertical: 12, borderRadius: 8, alignItems: 'center' }}
                  >
                    <Text style={{ color: '#5eead4', fontWeight: 'bold' }}>Thousand</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => multiplyAmount(1000000)}
                    style={{ flex: 1, backgroundColor: 'rgba(20, 184, 166, 0.2)', paddingVertical: 12, borderRadius: 8, alignItems: 'center' }}
                  >
                    <Text style={{ color: '#5eead4', fontWeight: 'bold' }}>Million</Text>
                  </Pressable>
                </View>
                {showCurrencyError && (
                  <Text style={{ color: '#f87171', fontSize: 14, marginTop: 4 }}>
                    Select currency
                  </Text>
                )}
              </View>

              <LinearGradient
                colors={['#14b8a6', '#0d9488']}
                style={{ borderRadius: 12, overflow: 'hidden', marginTop: 8 }}
              >
                <Pressable
                  onPress={handleSplitPayment}
                  style={{ width: '100%', paddingVertical: 16, alignItems: 'center' }}
                >
                  <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
                    SPLIT PAYMENT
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
