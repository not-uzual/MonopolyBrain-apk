import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

class SocketService {
  private socket: Socket | null = null;
  private gameCode: string | null = null;
  private isHost: boolean = false;


  connect() {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      this.socket.on('connect', () => {
        console.log('Connected to server:', this.socket?.id);

        if (this.gameCode) {
          this.socket?.emit('resume-game', {
            gameCode: this.gameCode,
            role: this.isHost ? 'host' : 'player',
          }, (response: { success: boolean; message?: string; isHost?: boolean }) => {
            if (response.success) {
              this.isHost = response.isHost ?? this.isHost;
              console.log('Resumed game room:', this.gameCode);
            } else {
              console.warn('Failed to resume game room:', response.message);
            }
          });
        }
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from server');
      });

      this.socket.on('connect_error', (error) => {
        console.error('Connection error:', error);
      });
    }
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.gameCode = null;
      this.isHost = false;
    }
  }

  createGame(callback: (response: { success: boolean; gameCode?: string; message?: string }) => void) {
    if (!this.socket) this.connect();
    
    this.socket?.emit('create-game', (response: { success: boolean; gameCode?: string }) => {
      if (response.success && response.gameCode) {
        this.gameCode = response.gameCode;
        this.isHost = true;
      }
      callback(response);
    });
  }

  joinGame(gameCode: string, callback: (response: { success: boolean; message?: string; isHost?: boolean }) => void) {
    if (!this.socket) this.connect();
    
    this.socket?.emit('join-game', gameCode, (response: { success: boolean; message?: string; isHost?: boolean }) => {
      if (response.success) {
        this.gameCode = gameCode;
        this.isHost = response.isHost || false;
      }
      callback(response);
    });
  }

  setPlayerCount(playerCount: number) {
    if (this.socket && this.gameCode && this.isHost) {
      this.socket.emit('set-player-count', { gameCode: this.gameCode, playerCount });
    }
  }

  submitPlayerName(name: string) {
    if (this.socket && this.gameCode) {
      this.socket.emit('submit-player-name', { gameCode: this.gameCode, name });
    }
  }

  startGame() {
    if (this.socket && this.gameCode && this.isHost) {
      this.socket.emit('start-game', { gameCode: this.gameCode });
    }
  }

  updateBalance(playerId: number, newBalance: number) {
    if (this.socket && this.gameCode) {
      this.socket.emit('update-balance', { gameCode: this.gameCode, playerId, newBalance });
    }
  }

  sendTransaction(transaction: any) {
    if (this.socket && this.gameCode) {
      this.socket.emit('transaction', { gameCode: this.gameCode, transaction });
    }
  }

  leaveGame() {
    if (this.socket && this.gameCode) {
      this.socket.emit('leave-game', this.gameCode);
      this.gameCode = null;
      this.isHost = false;
    }
  }

  onPlayerJoined(callback: (data: { players: string[] }) => void) {
    this.socket?.on('player-joined', callback);
  }

  onPlayerCountSet(callback: (playerCount: number) => void) {
    this.socket?.on('player-count-set', callback);
  }

  onPlayerNameSubmitted(callback: (data: { socketId: string; playerId: number; name: string }) => void) {
    this.socket?.on('player-name-submitted', callback);
  }

  onAllPlayersReady(callback: () => void) {
    this.socket?.on('all-players-ready', callback);
  }

  onGameStarted(callback: (data: { players: string[] }) => void) {
    this.socket?.on('game-started', callback);
  }

  onBalanceUpdated(callback: (data: { playerId: number; newBalance: number }) => void) {
    this.socket?.on('balance-updated', callback);
  }

  onTransactionReceived(callback: (transaction: any) => void) {
    this.socket?.on('transaction-received', callback);
  }

  onHostDisconnected(callback: () => void) {
    this.socket?.on('host-disconnected', callback);
  }

  onPlayerLeft(callback: (data: { socketId: string }) => void) {
    this.socket?.on('player-left', callback);
  }

  getGameCode() {
    return this.gameCode;
  }

  getIsHost() {
    return this.isHost;
  }

  removeAllListeners() {
    this.socket?.removeAllListeners();
  }
}

export default new SocketService();
