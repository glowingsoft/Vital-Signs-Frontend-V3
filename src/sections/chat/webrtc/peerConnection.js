let peer = null;
let localStream = null;
let remoteStream = null;
// MOVED to the top with the other module state — was previously declared
// mid-file (after addIceCandidate/closePeer already referenced it), which
// worked because of module-eval ordering but was confusing to read.
let pendingIceCandidates = [];

export const configuration = {
  iceServers: [
    {
      urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'],
    },

    { urls: ['turn:turn.coachcritic.com:3478?transport=udp', 'turn:turn.coachcritic.com:3478?transport=tcp'], username: '1783586430', credential: 'tcgcO/mZcXeoKuAW2wWseQ53pEw=' },
    // ⚠️ ADD A TURN SERVER FOR PRODUCTION — see note below. Without one,
    // calls between two peers on different networks (e.g. a web browser on
    // wifi and a phone on cellular data) can fail ICE negotiation entirely,
    // even once signaling/candidates are working correctly.
    // { urls: 'turn:your-turn.example.com:3478', username: 'user', credential: 'pass' },
  ],
  // FIXED — without this, the browser and react-native-webrtc were
  // disagreeing about whether audio+video should share one ICE/DTLS
  // transport or get one each. The result (seen in chrome://webrtc-internals):
  // two separate `transport` objects, one stuck at iceState="new" forever
  // because it never received any remote candidates — so the overall
  // connection could never reach "connected" and media never flowed in
  // either direction. Forcing max-bundle removes the ambiguity: everything
  // always rides one transport, on both ends, no negotiation required.
  bundlePolicy: 'max-bundle',
  rtcpMuxPolicy: 'require',
};

export const createPeer = () => {
  peer = new RTCPeerConnection(configuration);
  // ADDED — guard against stale candidates from a previous call (if
  // closePeer() was somehow skipped) leaking into this new peer.
  pendingIceCandidates = [];
  return peer;
};

export const getPeer = () => peer;

/**
 * Stop and release all local/remote media tracks and close the peer connection.
 * Safe to call multiple times.
 */
export const closePeer = () => {
  if (peer) {
    peer.getSenders().forEach((sender) => {
      if (sender.track) {
        sender.track.stop();
      }
    });
    peer.onicecandidate = null;
    peer.ontrack = null;
    peer.onconnectionstatechange = null;
    peer.onnegotiationneeded = null;
    peer.close();
    peer = null;
  }

  if (localStream) {
    localStream.getTracks().forEach((track) => track.stop());
    localStream = null;
  }

  if (remoteStream) {
    remoteStream.getTracks().forEach((track) => track.stop());
    remoteStream = null;
  }

  pendingIceCandidates = [];
};

const ensureMediaDevicesSupported = () => {
  if (!navigator?.mediaDevices?.getUserMedia) {
    throw new Error('Media devices are not supported in this browser.');
  }
};

export const getAudioStream = async () => {
  ensureMediaDevicesSupported();
  localStream = await navigator.mediaDevices.getUserMedia({
    audio: true,
    video: false,
  });

  return localStream;
};

export const getVideoStream = async () => {
  ensureMediaDevicesSupported();
  localStream = await navigator.mediaDevices.getUserMedia({
    audio: true,
    video: true,
  });

  return localStream;
};

export const getLocalStream = () => localStream;

let remoteStreamListeners = [];

export const setRemoteStream = (stream) => {
  remoteStream = stream;
  remoteStreamListeners.forEach((fn) => fn(stream));
};

export const subscribeRemoteStream = (fn) => {
  remoteStreamListeners.push(fn);
  return () => {
    remoteStreamListeners = remoteStreamListeners.filter((f) => f !== fn);
  };
};
export const getRemoteStream = () => remoteStream;

export const setLocalDescription = async (description) => {
  if (peer) {
    await peer.setLocalDescription(description);
  }
};

export const setRemoteDescription = async (description) => {
  if (peer) {
    await peer.setRemoteDescription(description);
    // ADDED — setRemoteDescription can also be called directly (not just
    // through acceptCall/handleCallAnswer), so flush here too in case
    // candidates were queued while waiting for this to happen.
    await flushPendingIceCandidates();
  }
};

export const createOffer = async () => {
  if (peer) {
    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    return offer;
  }
  return null;
};

export const createAnswer = async () => {
  if (peer) {
    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);
    return answer;
  }
  return null;
};

// FIXED — this is the core bug: candidates that arrive before the peer
// exists (callee hasn't tapped Accept yet, or the caller's peer hasn't
// finished being created) were being silently dropped via `if (!peer) return`.
// Now they're queued in BOTH cases (no peer yet, or peer exists but remote
// description isn't set yet) and flushed once setRemoteDescription runs.
export const addIceCandidate = async (candidate) => {
  if (!peer || !peer.remoteDescription) {
    pendingIceCandidates.push(candidate);
    return;
  }

  try {
    await peer.addIceCandidate(new RTCIceCandidate(candidate));
  } catch (err) {
    console.error(err);
  }
};

export const flushPendingIceCandidates = async () => {
  if (!peer || !peer.remoteDescription) return;

  while (pendingIceCandidates.length) {
    const candidate = pendingIceCandidates.shift();

    try {
      await peer.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      console.error(err);
    }
  }
};

// ── Mid-call switch to video (ADDED) ────────────────────────────────────────
// Grabs the camera and adds it to the already-connected PeerConnection.
// Both the requester and the accepter call this — the requester calls it
// before creating the renegotiation offer, and the accepter calls it
// (inside applyRenegotiationOffer) before answering, so both directions
// end up carrying video.
// FIXED — was calling peer.addTrack(videoTrack, localStream) unconditionally.
// When this runs on the ACCEPTER side (inside applyRenegotiationOffer), the
// offer we just applied already created a video transceiver/m-line. A blind
// addTrack() relies on the browser correctly matching that track to the
// existing transceiver — depending on the two sides' WebRTC stacks, it can
// instead create a SECOND video m-line, making the answer's m-line
// count/order not match the offer. That's invalid SDP: the other side's
// setRemoteDescription(answer) throws, and the whole connection (not just
// video) tears down. Explicitly reusing the existing transceiver removes
// that ambiguity entirely.
export const addVideoTrack = async () => {
  if (!peer) throw new Error('PeerConnection not initialized');

  if (localStream?.getVideoTracks()?.length) {
    // Already have a camera track (e.g. re-invoked) — just make sure it's on.
    toggleCamera(true);
    return localStream;
  }

  ensureMediaDevicesSupported();
  const camStream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: true,
  });
  const videoTrack = camStream.getVideoTracks()[0];
  if (!videoTrack) return localStream;

  if (localStream) {
    localStream.addTrack(videoTrack);
  } else {
    localStream = camStream;
  }

  const existingTransceiver = peer.getTransceivers().find((t) => t.receiver?.track?.kind === 'video' && (!t.sender || !t.sender.track));

  if (existingTransceiver) {
    existingTransceiver.direction = 'sendrecv';
    await existingTransceiver.sender.replaceTrack(videoTrack);
  } else {
    // No pending video transceiver — this is the requester's side, where
    // this genuinely is the first video track and a new m-line is correct.
    peer.addTrack(videoTrack, localStream);
  }

  return localStream;
};

// Requester side: after addVideoTrack(), (re)offer so the new video
// m-line gets negotiated.
export const createRenegotiationOffer = async () => {
  if (!peer) throw new Error('PeerConnection not initialized');
  const offer = await peer.createOffer();
  await peer.setLocalDescription(offer);
  return offer;
};

// Accepter side: apply the incoming renegotiation offer, add our own
// camera track so the answer is bidirectional video, and answer.
export const applyRenegotiationOffer = async (offer) => {
  if (!peer) throw new Error('PeerConnection not initialized');
  await peer.setRemoteDescription(offer);
  await flushPendingIceCandidates();
  await addVideoTrack();
  const answer = await peer.createAnswer();
  await peer.setLocalDescription(answer);
  return answer;
};

// Requester side: finish the handshake once the answer comes back.
export const applyRenegotiationAnswer = async (answer) => {
  if (!peer) return;
  await peer.setRemoteDescription(answer);
};

export const setupPeerListeners = (callbacks) => {
  if (!peer) return;

  const { onIceCandidate, onTrack, onConnectionStateChange, onNegotiationNeeded } = callbacks;

  if (onIceCandidate) {
    peer.onicecandidate = (event) => {
      if (event.candidate) {
        console.log('onicecandidate event:', event.candidate);
        onIceCandidate(event.candidate);
      }
    };
  }

  peer.ontrack = (event) => {
    const stream = event.streams?.[0];
    console.log('ontrack event:', event, 'stream:', stream);
    if (!stream) return;

    const existing = remoteStream || new MediaStream();

    stream.getTracks().forEach((track) => {
      console.log({
        kind: track.kind,
        enabled: track.enabled,
        muted: track.muted,
        readyState: track.readyState,
        id: track.id,
      });
      const exists = existing.getTracks().some((t) => t.id === track.id);
      if (!exists) existing.addTrack(track);
    });
    console.log('Updated remoteStream:', existing);
    remoteStream = existing;

    if (onTrack) onTrack(existing);
  };

  if (onConnectionStateChange) {
    peer.onconnectionstatechange = () => {
      console.log('Connection:', peer.connectionState);
      onConnectionStateChange(peer.connectionState);
    };
    peer.oniceconnectionstatechange = () => {
      console.log('ICE:', peer.iceConnectionState);
    };
  }

  if (onNegotiationNeeded) {
    peer.onnegotiationneeded = onNegotiationNeeded;
  }
};

export const addTrackToPeer = (track, stream) => {
  if (peer) {
    peer.addTrack(track, stream);
  }
};

export const replaceTrack = async (newTrack) => {
  if (!peer) return;

  const sender = peer.getSenders().find((s) => s.track && s.track.kind === newTrack.kind);
  if (sender) {
    await sender.replaceTrack(newTrack);
  }
};

export const toggleMic = (enabled) => {
  if (localStream) {
    localStream.getAudioTracks().forEach((track) => {
      track.enabled = enabled;
    });
  }
};

export const toggleCamera = (enabled) => {
  if (localStream) {
    localStream.getVideoTracks().forEach((track) => {
      track.enabled = enabled;
    });
  }
};

/**
 * Switch between front/back camera. Only requests a new video track
 * (audio is left untouched) so we don't leak an extra, unused mic track.
 */
export const switchCamera = async () => {
  if (!localStream) return null;

  const videoTrack = localStream.getVideoTracks()[0];
  if (!videoTrack) return null;

  ensureMediaDevicesSupported();

  const currentFacingMode = videoTrack.getSettings().facingMode;
  const newFacingMode = currentFacingMode === 'environment' ? 'user' : 'environment';

  let newStream;
  try {
    newStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: newFacingMode } },
    });
  } catch (error) {
    console.error('Error switching camera:', error);
    return null;
  }

  const newVideoTrack = newStream.getVideoTracks()[0];
  if (!newVideoTrack) return null;

  await replaceTrack(newVideoTrack);

  videoTrack.stop();
  localStream.removeTrack(videoTrack);
  localStream.addTrack(newVideoTrack);

  return localStream;
};
