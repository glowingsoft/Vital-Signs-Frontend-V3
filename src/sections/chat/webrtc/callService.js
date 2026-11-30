import {
  createPeer,
  getPeer,
  closePeer,
  getAudioStream,
  getVideoStream,
  setupPeerListeners,
  addIceCandidate,
  getLocalStream,
  flushPendingIceCandidates,
  addVideoTrack, // ADDED
  createRenegotiationOffer, // ADDED
  applyRenegotiationOffer, // ADDED
  applyRenegotiationAnswer, // ADDED
} from './peerConnection';

// Call state management
let callState = {
  isActive: false,
  isOutgoing: false,
  isIncoming: false,
  callType: null, // 'audio' or 'video'
  callerId: null,
  calleeId: null,
  callerName: null,
  callerAvatar: null,
  startTime: null,
};

export const getCallState = () => callState;

export const resetCallState = () => {
  callState = {
    isActive: false,
    isOutgoing: false,
    isIncoming: false,
    callType: null,
    callerId: null,
    calleeId: null,
    callerName: null,
    callerAvatar: null,
    startTime: null,
  };
};

/**
 * Initiate an outgoing call
 * @param {Object} params
 * @param {Object} params.socket - Socket.io instance
 * @param {string} params.targetUserId - User ID to call
 * @param {string} params.callType - 'audio' or 'video'
 * @param {Function} params.onIceCandidate - Callback for ICE candidate
 * @param {Function} params.onTrack - Callback when remote track is received
 * @param {Function} params.onConnectionStateChange - Callback for connection state changes
 */
export const initiateCall = async ({ socket, targetUserId, callType = 'audio', onIceCandidate, onTrack, onConnectionStateChange }) => {
  try {
    // Get the appropriate stream based on call type
    const stream = callType === 'video' ? await getVideoStream() : await getAudioStream();

    // Create peer connection
    const peer = createPeer();

    // Add local stream tracks to peer
    stream?.getTracks()?.forEach((track) => {
      peer.addTrack(track, stream);
    });

    // Setup peer listeners
    setupPeerListeners({
      onIceCandidate: (candidate) => {
        if (onIceCandidate) onIceCandidate(candidate);
      },
      onTrack: (remoteStream) => {
        if (onTrack) onTrack(remoteStream);
      },
      onConnectionStateChange: (state) => {
        if (onConnectionStateChange) onConnectionStateChange(state);
      },
    });

    // Create and set local offer
    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);

    // Update call state
    callState = {
      ...callState,
      isActive: true,
      isOutgoing: true,
      isIncoming: false,
      callType,
      calleeId: targetUserId,
      startTime: Date.now(),
    };

    // Emit callUser event to server
    socket.emit('callUser', {
      targetUserId,
      offer,
      callType,
      isVideoCall: callType === 'video',
    });

    return { peer, offer, stream };
  } catch (error) {
    console.error('Error initiating call:', error);
    // Make sure we don't leave the mic/camera on or a half-open peer around.
    closePeer();
    resetCallState();
    throw error;
  }
};

/**
 * Accept an incoming call
 * @param {Object} params
 * @param {Object} params.socket - Socket.io instance
 * @param {string} params.callerId - ID of the caller
 * @param {Object} params.offer - SDP offer from caller
 * @param {string} params.callType - 'audio' or 'video'
 * @param {Function} params.onIceCandidate - Callback for ICE candidate
 * @param {Function} params.onTrack - Callback when remote track is received
 * @param {Function} params.onConnectionStateChange - Callback for connection state changes
 */
export const acceptCall = async ({ socket, callerId, offer, callType = 'audio', onIceCandidate, onTrack, onConnectionStateChange }) => {
  try {
    // Get the appropriate stream based on call type
    const stream = callType === 'video' ? await getVideoStream() : await getAudioStream();

    // Create peer connection
    const peer = createPeer();

    // Add local stream tracks to peer
    stream.getTracks().forEach((track) => {
      peer.addTrack(track, stream);
    });

    // Setup peer listeners
    setupPeerListeners({
      onIceCandidate: (candidate) => {
        if (onIceCandidate) onIceCandidate(candidate);
      },
      onTrack: (remoteStream) => {
        if (onTrack) onTrack(remoteStream);
      },
      onConnectionStateChange: (state) => {
        if (onConnectionStateChange) onConnectionStateChange(state);
      },
    });

    // Set remote description (offer from caller)
    await peer.setRemoteDescription(offer);
    await flushPendingIceCandidates();
    // Create and set local answer
    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);

    // Update call state
    callState = {
      ...callState,
      isActive: true,
      isOutgoing: false,
      isIncoming: true,
      callType,
      callerId,
      startTime: Date.now(),
    };

    // Emit answerCall event to server
    socket.emit('answerCall', {
      targetUserId: callerId,
      answer,
    });

    return { peer, answer, stream };
  } catch (error) {
    console.error('Error accepting call:', error);
    closePeer();
    resetCallState();
    throw error;
  }
};

/**
 * Reject an incoming call
 * @param {Object} params
 * @param {Object} params.socket - Socket.io instance
 * @param {string} params.callerId - ID of the caller
 * @param {boolean} [params.busy] - true if rejecting because we're already on another call
 */
export const rejectCall = ({ socket, callerId, busy = false }) => {
  socket.emit('rejectCall', {
    targetUserId: callerId,
    reason: busy ? 'busy' : 'declined',
  });
  resetCallState();
};

/**
 * End an active call and fully release local media + the peer connection.
 * @param {Object} params
 * @param {Object} params.socket - Socket.io instance
 * @param {string} params.targetUserId - ID of the other user
 */
export const endCall = ({ socket, targetUserId }) => {
  if (targetUserId) {
    socket.emit('endCall', {
      targetUserId,
    });
  }

  closePeer();
  resetCallState();
};

/**
 * Send ICE candidate to peer
 * @param {Object} params
 * @param {Object} params.socket - Socket.io instance
 * @param {string} params.targetUserId - ID of the target user
 * @param {RTCIceCandidate} params.candidate - ICE candidate
 */
export const sendIceCandidate = ({ socket, targetUserId, candidate }) => {
  socket.emit('iceCandidate', {
    targetUserId,
    candidate,
  });
};

/**
 * Handle incoming ICE candidate
 * @param {RTCIceCandidate} candidate
 */
export const handleIceCandidate = async (candidate) => {
  await addIceCandidate(candidate);
};

/**
 * Handle incoming call answer
 * @param {Object} params
 * @param {RTCSessionDescriptionInit} params.answer - SDP answer
 */
export const handleCallAnswer = async ({ answer }) => {
  const peer = getPeer();
  if (peer) {
    await peer.setRemoteDescription(answer);
    await flushPendingIceCandidates();
  }
};

/**
 * Toggle microphone on/off
 * @param {boolean} enabled
 */
export const toggleMicrophone = (enabled) => {
  const localStream = getLocalStream();
  if (localStream) {
    localStream?.getAudioTracks()?.forEach((track) => {
      track.enabled = enabled;
    });
  }
};

/**
 * Toggle camera on/off
 * @param {boolean} enabled
 */
export const toggleCamera = (enabled) => {
  const localStream = getLocalStream();
  if (localStream) {
    localStream?.getVideoTracks()?.forEach((track) => {
      track.enabled = enabled;
    });
  }
};

// ── Mid-call switch to video (ADDED) ────────────────────────────────────────
// Mirrors the request/accept handshake used on mobile, over the same socket
// events the NestJS gateway already relays: switchToVideoRequest,
// switchToVideoAccepted, switchToVideoDeclined, switchToVideoCancelled,
// renegotiateOffer, renegotiateAnswer.

/** Ask the other party to switch this audio call to video. */
export const requestSwitchToVideo = ({ socket, targetUserId }) => {
  socket.emit('switchToVideoRequest', { targetUserId });
};

/** Cancel our own outgoing switch-to-video request while waiting. */
export const cancelSwitchToVideoRequest = ({ socket, targetUserId }) => {
  socket.emit('switchToVideoCancelled', { targetUserId });
};

/** Accept an incoming switch-to-video request. */
export const acceptSwitchToVideoRequest = ({ socket, targetUserId }) => {
  socket.emit('switchToVideoAccepted', { targetUserId });
};

/** Decline an incoming switch-to-video request. */
export const declineSwitchToVideoRequest = ({ socket, targetUserId }) => {
  socket.emit('switchToVideoDeclined', { targetUserId });
};

/**
 * Requester side, step 2 — fires once the other party accepts. Grabs our
 * camera, renegotiates the existing connection to add the video track, and
 * sends the new offer.
 */
export const completeSwitchToVideoAsRequester = async ({ socket, targetUserId }) => {
  await addVideoTrack();
  const offer = await createRenegotiationOffer();
  socket.emit('renegotiateOffer', { targetUserId, offer });
};

/**
 * Accepter side — fires when the renegotiation offer arrives. Applies it,
 * adds our own camera so the answer carries video both ways, and answers.
 */
export const handleRenegotiateOffer = async ({ socket, targetUserId, offer }) => {
  const answer = await applyRenegotiationOffer(offer);
  socket.emit('renegotiateAnswer', { targetUserId, answer });
};

/** Requester side — finishes the handshake once the answer comes back. */
export const handleRenegotiateAnswer = async ({ answer }) => {
  await applyRenegotiationAnswer(answer);
};

/**
 * Cleanup call resources. Safe to call any time (idempotent),
 * including from remote "call ended/rejected" events and on unmount.
 */
export const cleanupCall = () => {
  closePeer();
  resetCallState();
};
