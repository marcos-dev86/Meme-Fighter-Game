/** WebRTC nativo: exige APK/dev build. No Expo Go fica nulo e o resto do jogo funciona. */
let PC: any = null;
try {
  PC = require('react-native-webrtc').RTCPeerConnection;
} catch {
  PC = null;
}
export const PeerConnection: any = PC;
