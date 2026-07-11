import { useState, useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { View, Text, Pressable, Modal, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import CreditCard from '../component/CreditCard';
import Transfer from '../component/Transfer';
import BankPay from '../component/BankPay';
import BankCollect from '../component/BankCollect';
import SplitPayment from '../component/SplitPayment';
import MoneyStore from '../component/MoneyStore';
import socketService from '../utils/socket';
import {
  acknowledgePaymentSuccess,
  consumePaymentSuccess,
  subscribePaymentSuccess,
} from '../utils/paymentEvents';

interface Player {
  id: number;
  name: string;
  balance: number;
  cardNumber: string;
  color: readonly [string, string, ...string[]];
}

interface GameProps {
  players: Player[];
  setPlayers: Dispatch<SetStateAction<Player[]>>;
  onPlayersSetup: (players: Player[]) => void;
  gameMode: 'local' | 'online';
  gameCode?: string;
  adminName?: string;
  isHost?: boolean;
}

export default function Game({ players, setPlayers, onPlayersSetup, gameMode, gameCode, adminName, isHost: isHostProp }: GameProps) {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [showStartButton, setShowStartButton] = useState(true);
  const [showMoneyStore, setShowMoneyStore] = useState(false);
  const isOnline = gameMode === 'online';
  const showGameCode = !!gameCode;
  const isHost = isHostProp ?? (isOnline && showGameCode);

  const PLAYER_COLORS: readonly [string, string, ...string[]][] = [
    ['#ef4444', '#b91c1c'], // red
    ['#3b82f6', '#1d4ed8'], // blue
    ['#eab308', '#a16207'], // yellow
    ['#a855f7', '#7e22ce'], // purple
    ['#ec4899', '#be185d'], // pink
    ['#f97316', '#c2410c'], // orange
    ['#14b8a6', '#0f766e'], // teal
    ['#6366f1', '#4338ca']  // indigo
  ];

  const generateCardNumber = () => {
    return `${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)}`;
  };

  // Socket listeners for online mode
  useEffect(() => {
    if (!isOnline) return;

    socketService.onBalanceUpdated((data) => {
      setPlayers((currentPlayers) => currentPlayers.map((player: Player) =>
        player.id === data.playerId ? { ...player, balance: data.newBalance } : player
      ));
    });

    // Listen for player joins
    socketService.onPlayerJoined((data) => {
      const playersList = data.players.map((name: string, index: number) => ({
        id: index + 1,
        name,
        balance: 15000000,
        cardNumber: generateCardNumber(),
        color: PLAYER_COLORS[index % PLAYER_COLORS.length]
      }));
      setPlayers(playersList);
    });

    // Listen for game started event
    socketService.onGameStarted((data) => {
      const playersList = data.players.map((name: string, index: number) => ({
        id: index + 1,
        name,
        balance: 15000000,
        cardNumber: generateCardNumber(),
        color: PLAYER_COLORS[index % PLAYER_COLORS.length]
      }));
      setPlayers(playersList);
      setShowStartButton(false);
      onPlayersSetup(playersList);
    });

    return () => {
      socketService.removeAllListeners();
    };
  }, [isOnline]);

  useEffect(() => {
    const applyPaymentSuccess = (paymentId: string, gameMoneyAmount: number) => {
      if (!adminName) {
        return;
      }

      setPlayers((currentPlayers) => {
        const currentPlayer = currentPlayers.find((player) => player.name === adminName);

        if (!currentPlayer) {
          return currentPlayers;
        }

        return currentPlayers.map((player) =>
          player.id === currentPlayer.id ? { ...player, balance: player.balance + gameMoneyAmount } : player
        );
      });

      setShowMoneyStore(false);
      acknowledgePaymentSuccess(paymentId);
      Alert.alert(
        'Purchase Successful!',
        `${gameMoneyAmount.toLocaleString()} has been added to your balance.`
      );
    };

    const pendingPayment = consumePaymentSuccess();
    if (pendingPayment) {
      applyPaymentSuccess(pendingPayment.paymentId, pendingPayment.gameMoney);
    }

    const unsubscribe = subscribePaymentSuccess((event) => {
      applyPaymentSuccess(event.paymentId, event.gameMoney);
    });

    return unsubscribe;
  }, [adminName, setPlayers]);

  const handleStartGame = () => {
    if (isOnline && isHost) {
      socketService.startGame();
      setShowStartButton(false);
    }
  };

  const updatePlayerBalance = (playerId: number, newBalance: number) => {
    setPlayers((currentPlayers) => currentPlayers.map(player =>
      player.id === playerId ? { ...player, balance: newBalance } : player
    ));
    
    if (isOnline) {
      socketService.updateBalance(playerId, newBalance);
    }
  };

  const tabs = [
    { id: 'bankPay', label: 'Bank Pay', icon: '🏦', colors: ['#22c55e', '#16a34a'] },
    { id: 'bankCollect', label: 'Bank Collect', icon: '💰', colors: ['#ef4444', '#dc2626'] },
    { id: 'transfer', label: 'Transfer', icon: '💸', colors: ['#3b82f6', '#2563eb'] },
    { id: 'splitPayment', label: 'Split Pay', icon: '👥', colors: ['#14b8a6', '#0d9488'] }
  ];

  return (
    <LinearGradient
      colors={['#047857', '#065f46', '#064e3b']}
      style={{ flex: 1 }}
    >
      {/* Main Content */}
      <View style={{ flex: 1 }}>
        {/* Header */}
        <View style={{ height: 56 }} />
        <View style={{ alignItems: 'center', marginBottom: 32, paddingTop: 16, paddingHorizontal: 16 }}>
          <Text style={{ fontSize: 36, fontWeight: '900', color: '#eab308' }}>
            MONOPOLY BRAIN
          </Text>
          <Text style={{ color: 'rgba(253, 224, 71, 0.8)', marginTop: 8 }}>Track Your Money</Text>
          
          {/* Game Code and Start Button (Host Only) */}
          {isOnline && gameCode && isHost && showGameCode && (
            <View style={{ marginTop: 16, alignItems: 'center', width: '100%' }}>
              <View style={{ backgroundColor: 'rgba(234, 179, 8, 0.2)', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, borderWidth: 2, borderColor: '#fde047' }}>
                <Text style={{ color: 'rgba(253, 224, 71, 0.8)', fontSize: 12, textAlign: 'center', marginBottom: 4 }}>
                  GAME CODE
                </Text>
                <Text style={{ color: '#fde047', fontSize: 32, fontWeight: '900', textAlign: 'center', letterSpacing: 8 }}>
                  {gameCode}
                </Text>
                <Text style={{ color: 'rgba(253, 224, 71, 0.8)', fontSize: 12, textAlign: 'center', marginTop: 4 }}>
                  Share this code with players
                </Text>
              </View>
              
              {/* Start Game Button */}
              {isHost && showStartButton && (
                <LinearGradient
                  colors={['#22c55e', '#16a34a']}
                  style={{ marginTop: 16, borderRadius: 12, overflow: 'hidden', paddingHorizontal: 32 }}
                >
                  <Pressable
                    onPress={handleStartGame}
                    style={{ paddingVertical: 12, alignItems: 'center' }}
                  >
                    <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
                      START GAME ({players.length} {players.length === 1 ? 'PLAYER' : 'PLAYERS'})
                    </Text>
                  </Pressable>
                </LinearGradient>
              )}
            </View>
          )}
        </View>

        {/* Player Cards or Waiting Message */}
        {players.length > 0 ? (
          <View style={{ marginBottom: 32 }}>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#fde047', textAlign: 'center', marginBottom: 16, paddingHorizontal: 16 }}>
              Player Cards
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
            >
              {players.map(player => (
                <View key={player.id} style={{ width: 350 }}>
                  <CreditCard player={player} />
                </View>
              ))}
            </ScrollView>

            {/* Buy Money Button */}
            <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
              <LinearGradient
                colors={['#eab308', '#ca8a04']}
                style={{ borderRadius: 12, overflow: 'hidden' }}
              >
                <Pressable
                  onPress={() => setShowMoneyStore(true)}
                  style={{ paddingVertical: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}
                >
                  <Text style={{ fontSize: 28, marginRight: 8 }}>💰</Text>
                  <Text style={{ color: 'black', fontWeight: 'bold', fontSize: 20 }}>
                    Buy Money
                  </Text>
                </Pressable>
              </LinearGradient>
            </View>
          </View>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
            <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#fde047', textAlign: 'center', marginBottom: 16 }}>
              👥 Waiting for players...
            </Text>
            <Text style={{ fontSize: 16, color: 'rgba(253, 224, 71, 0.7)', textAlign: 'center' }}>
              Share the game code above with other players
            </Text>
          </View>
        )}
      </View>

      {/* Tab Bar (Host Only) */}
      {players.length > 0 && isHost && !showStartButton && (
        <View style={{ borderTopWidth: 2, borderTopColor: 'rgba(234, 179, 8, 0.3)' }}>
          <LinearGradient
            colors={['#047857', '#065f46']}
            style={{ flexDirection: 'row' }}
          >
            {tabs.map((tab) => (
              <Pressable
                key={tab.id}
                onPress={() => setActiveModal(tab.id)}
                style={{ flex: 1, alignItems: 'center', paddingVertical: 12 }}
              >
                <Text style={{ fontSize: 28, marginBottom: 4 }}>{tab.icon}</Text>
                <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold', textAlign: 'center' }}>
                  {tab.label}
                </Text>
              </Pressable>
            ))}
          </LinearGradient>
        </View>
      )}

      {/* Action Modals */}
      {activeModal === 'splitPayment' && (
        <SplitPayment
          players={players}
          onClose={() => setActiveModal(null)}
          updatePlayerBalance={updatePlayerBalance}
        />
      )}

      {activeModal === 'transfer' && (
        <Transfer
          players={players}
          onClose={() => setActiveModal(null)}
          updatePlayerBalance={updatePlayerBalance}
        />
      )}

      {activeModal === 'bankPay' && (
        <BankPay
          players={players}
          onClose={() => setActiveModal(null)}
          updatePlayerBalance={updatePlayerBalance}
        />
      )}

      {activeModal === 'bankCollect' && (
        <BankCollect
          players={players}
          onClose={() => setActiveModal(null)}
          updatePlayerBalance={updatePlayerBalance}
        />
      )}

      {/* Money Store */}
      <MoneyStore
        visible={showMoneyStore}
        onClose={() => setShowMoneyStore(false)}
        playerName={adminName || 'Player'}
      />
    </LinearGradient>
  );
}
