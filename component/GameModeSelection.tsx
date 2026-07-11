import { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import socketService from '../utils/socket';

interface GameModeSelectionProps {
  onJoinSuccess: (gameCode: string, playerName: string) => void;
}

export default function GameModeSelection({ onJoinSuccess }: GameModeSelectionProps) {
  const [gameCode, setGameCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [step, setStep] = useState<'code' | 'name'>('code');
  const [loading, setLoading] = useState(false);

  const handleCodeSubmit = () => {
    if (!gameCode.trim() || gameCode.length !== 6) {
      Alert.alert('Invalid Code', 'Please enter a valid 6-digit game code');
      return;
    }
    setStep('name');
  };

  const handleJoin = () => {
    if (!playerName.trim()) {
      Alert.alert('Invalid Name', 'Please enter your name');
      return;
    }

    setLoading(true);
    socketService.joinGame(gameCode, (response) => {
      setLoading(false);
      if (response.success) {
        socketService.submitPlayerName(playerName.trim());
        onJoinSuccess(gameCode, playerName.trim());
      } else {
        Alert.alert('Error', response.message || 'Failed to join game');
        setStep('code');
      }
    });
  };

  if (step === 'code') {
    return (
      <View style={{ alignItems: 'center', width: '100%', maxWidth: 400 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#fde047', marginBottom: 24, textAlign: 'center' }}>
          Enter Game Code to Join
        </Text>
        
        <TextInput
          value={gameCode}
          onChangeText={setGameCode}
          maxLength={6}
          keyboardType="number-pad"
          placeholder="000000"
          placeholderTextColor="rgba(255,255,255,0.5)"
          style={{ 
            width: '100%', 
            paddingHorizontal: 24, 
            paddingVertical: 16, 
            fontSize: 32, 
            textAlign: 'center', 
            backgroundColor: 'rgba(255,255,255,0.2)', 
            borderWidth: 4, 
            borderColor: 'rgba(234, 179, 8, 0.5)', 
            borderRadius: 12, 
            color: 'white', 
            marginBottom: 24,
            letterSpacing: 8
          }}
          autoFocus
        />

        <LinearGradient
          colors={['#22c55e', '#16a34a']}
          style={{ borderRadius: 12, overflow: 'hidden', width: '100%' }}
        >
          <Pressable
            onPress={handleCodeSubmit}
            style={{ paddingVertical: 16, alignItems: 'center' }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
              CONTINUE
            </Text>
          </Pressable>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={{ alignItems: 'center', width: '100%', maxWidth: 400 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#fde047', marginBottom: 24, textAlign: 'center' }}>
        Enter Your Name
      </Text>
      
      <TextInput
        value={playerName}
        onChangeText={setPlayerName}
        placeholder="Your Name"
        placeholderTextColor="rgba(255,255,255,0.5)"
        style={{ 
          width: '100%', 
          paddingHorizontal: 24, 
          paddingVertical: 16, 
          fontSize: 24, 
          textAlign: 'center', 
          backgroundColor: 'rgba(255,255,255,0.2)', 
          borderWidth: 4, 
          borderColor: 'rgba(234, 179, 8, 0.5)', 
          borderRadius: 12, 
          color: 'white', 
          marginBottom: 24
        }}
        autoFocus
      />

      <LinearGradient
        colors={['#22c55e', '#16a34a']}
        style={{ borderRadius: 12, overflow: 'hidden', width: '100%' }}
      >
        <Pressable
          onPress={handleJoin}
          disabled={loading}
          style={{ paddingVertical: 16, alignItems: 'center', opacity: loading ? 0.6 : 1 }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
            {loading ? 'JOINING...' : 'JOIN GAME'}
          </Text>
        </Pressable>
      </LinearGradient>
    </View>
  );
}
