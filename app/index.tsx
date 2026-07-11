import { useState, useEffect } from 'react';
import { Text, View, Pressable, TextInput, Modal, Alert } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import Game from './game';
import GameModeSelection from '../component/GameModeSelection';
import socketService from '../utils/socket';

interface Player {
  id: number;
  name: string;
  balance: number;
  cardNumber: string;
  color: readonly [string, string, ...string[]];
}

export default function Index() {
  // const [user, setUser] = useState<GoogleUser | null>(null);
  const [showModeSelection, setShowModeSelection] = useState(false);
  const [showAdminInput, setShowAdminInput] = useState(false);
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [gameCode, setGameCode] = useState<string | undefined>();
  const [isHost, setIsHost] = useState(false);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);

  const handleStartGame = () => {
    setShowModeSelection(true);
  };

  const handleHostSelected = () => {
    setShowModeSelection(false);
    setShowAdminInput(true);
  };

  const handleJoinSelected = () => {
    setShowModeSelection(false);
    setShowJoinInput(true);
  };

  const handleAdminSubmit = () => {
    if (!adminName.trim()) {
      Alert.alert('Required', 'Please enter your name');
      return;
    }

    setLoading(true);
    socketService.createGame((response) => {
      setLoading(false);
      if (response.success && response.gameCode) {
        socketService.submitPlayerName(adminName.trim());
        setGameCode(response.gameCode);
        setIsHost(true);
        setShowAdminInput(false);
      } else {
        Alert.alert('Error', response.message || 'Failed to create game');
      }
    });
  };

  const handlePlayersSetup = (playerList: Player[]) => {
    setPlayers(playerList);
  };

  const handleJoinSuccess = (code: string, name: string) => {
    setGameCode(code);
    setPlayerName(name);
    setIsHost(false);
    setShowJoinInput(false);
  };

  if (gameCode && !showAdminInput && !showJoinInput) {
    return (
      <Game 
        players={players} 
        setPlayers={setPlayers} 
        onPlayersSetup={handlePlayersSetup}
        gameMode="online"
        gameCode={gameCode}
        adminName={adminName || playerName}
        isHost={isHost}
      />
    );
  }

  return (
    <LinearGradient
      colors={['#166534', '#14532d']}
      style={{ flex: 1 }}
    >
      <View style={{ height: 56 }} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 56, fontWeight: '900', color: '#eab308', marginBottom: 24, textAlign: 'center', letterSpacing: -2 }}>
            MONOPOLY
          </Text>
          <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#fde047', marginBottom: 40, textAlign: 'center' }}>
            BRAIN
          </Text>
          
          {!showModeSelection && !showAdminInput && !showJoinInput && (
            <View style={{ alignItems: 'center', width: '100%', maxWidth: 400 }}>
              <LinearGradient
                colors={['#eab308', '#ca8a04']}
                style={{ paddingHorizontal: 48, paddingVertical: 16, borderRadius: 12, borderWidth: 4, borderColor: '#facc15', width: '100%', marginBottom: 16 }}
              >
                <Pressable onPress={handleStartGame}>
                  <Text style={{ color: 'black', fontWeight: '900', fontSize: 24, textAlign: 'center' }}>
                    START GAME
                  </Text>
                </Pressable>
              </LinearGradient>
            </View>
          )}
        </View>
      </View>

      {/* Mode Selection Modal */}
      <Modal visible={showModeSelection} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 32, borderWidth: 4, borderColor: 'rgba(234, 179, 8, 0.3)', width: '100%', maxWidth: 448 }}>
            <Text style={{ fontSize: 30, fontWeight: 'bold', color: '#fde047', marginBottom: 32, textAlign: 'center' }}>
              Choose Mode
            </Text>
            
            {/* Host Button */}
            <LinearGradient
              colors={['#22c55e', '#16a34a']}
              style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 16 }}
            >
              <Pressable
                onPress={handleHostSelected}
                style={{ paddingVertical: 20, alignItems: 'center' }}
              >
                <Text style={{ fontSize: 32, marginBottom: 8 }}>🏠</Text>
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>HOST GAME</Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4 }}>Create a new game</Text>
              </Pressable>
            </LinearGradient>

            {/* Join Button */}
            <LinearGradient
              colors={['#3b82f6', '#2563eb']}
              style={{ borderRadius: 12, overflow: 'hidden' }}
            >
              <Pressable
                onPress={handleJoinSelected}
                style={{ paddingVertical: 20, alignItems: 'center' }}
              >
                <Text style={{ fontSize: 32, marginBottom: 8 }}>🎮</Text>
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>JOIN GAME</Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4 }}>Enter game code</Text>
              </Pressable>
            </LinearGradient>

            {/* Cancel Button */}
            <Pressable
              onPress={() => setShowModeSelection(false)}
              style={{ marginTop: 24, alignItems: 'center' }}
            >
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Join Game Modal */}
      {showJoinInput && (
        <Modal visible={true} transparent animationType="fade">
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 32, borderWidth: 4, borderColor: 'rgba(234, 179, 8, 0.3)', width: '100%', maxWidth: 448 }}>
              <GameModeSelection onJoinSuccess={handleJoinSuccess} />
              
              <Pressable
                onPress={() => setShowJoinInput(false)}
                style={{ marginTop: 24, alignItems: 'center' }}
              >
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>← Back</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}

      {/* Admin Name Input Modal */}
      <Modal visible={showAdminInput} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 32, borderWidth: 4, borderColor: 'rgba(234, 179, 8, 0.3)', width: '100%', maxWidth: 448 }}>
            <Text style={{ fontSize: 30, fontWeight: 'bold', color: '#fde047', marginBottom: 8, textAlign: 'center' }}>
              Welcome Host!
            </Text>
            <Text style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 24, fontSize: 14 }}>
              Enter your name to create game
            </Text>
            
            <TextInput
              value={adminName}
              onChangeText={setAdminName}
              placeholder="Your name"
              placeholderTextColor="rgba(255,255,255,0.5)"
              style={{ 
                width: '100%', 
                paddingHorizontal: 24, 
                paddingVertical: 16, 
                fontSize: 20, 
                textAlign: 'center', 
                backgroundColor: 'rgba(255,255,255,0.2)', 
                borderWidth: 4, 
                borderColor: 'rgba(234, 179, 8, 0.5)', 
                borderRadius: 12, 
                color: 'white', 
                marginBottom: 24
              }}
              autoFocus
              onSubmitEditing={handleAdminSubmit}
            />

            <LinearGradient
              colors={['#22c55e', '#16a34a']}
              style={{ borderRadius: 12, overflow: 'hidden' }}
            >
              <Pressable
                onPress={handleAdminSubmit}
                disabled={loading}
                style={{ paddingVertical: 16, alignItems: 'center', opacity: loading ? 0.6 : 1 }}
              >
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>
                  {loading ? 'CREATING...' : 'CREATE GAME'}
                </Text>
              </Pressable>
            </LinearGradient>

            <Pressable
              onPress={() => setShowAdminInput(false)}
              style={{ marginTop: 24, alignItems: 'center' }}
            >
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>← Back</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}
