// Export call service functions
export {
  getCallState,
  resetCallState,
  initiateCall,
  acceptCall,
  rejectCall,
  endCall,
  sendIceCandidate,
  handleIceCandidate,
  handleCallAnswer,
  toggleMicrophone,
  toggleCamera as toggleCameraCall,
  cleanupCall,
  // ADDED — switch-to-video
  requestSwitchToVideo,
  cancelSwitchToVideoRequest,
  acceptSwitchToVideoRequest,
  declineSwitchToVideoRequest,
  completeSwitchToVideoAsRequester,
  handleRenegotiateOffer,
  handleRenegotiateAnswer,
} from './callService';

// Export peer connection functions
export {
  configuration,
  createPeer,
  getPeer,
  closePeer,
  getAudioStream,
  getVideoStream,
  getLocalStream,
  setRemoteStream,
  getRemoteStream,
  setLocalDescription,
  setRemoteDescription,
  createOffer,
  createAnswer,
  addIceCandidate,
  setupPeerListeners,
  addTrackToPeer,
  replaceTrack,
  toggleMic,
  toggleCamera as toggleCameraPeer,
  switchCamera,
  // ADDED — switch-to-video
  addVideoTrack,
  createRenegotiationOffer,
  applyRenegotiationOffer,
  applyRenegotiationAnswer,
} from './peerConnection';

// Export components
export { IncomingCallDialog } from './incoming-call-dialog';
export { OutgoingCallDialog } from './outgoing-call-dialog';
export { ActiveCallDialog } from './active-call-dialog';
