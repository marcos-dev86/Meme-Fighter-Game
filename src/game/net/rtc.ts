/** WebRTC do navegador. No celular vale rtc.native.ts. */
export const PeerConnection: any = (globalThis as any).RTCPeerConnection ?? null;
