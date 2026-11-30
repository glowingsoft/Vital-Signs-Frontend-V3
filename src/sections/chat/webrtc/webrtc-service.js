import { CONFIG } from 'src/config-global';

// Browser port of the mobile app's webrtcService.ts — signaling helper
// around a single RTCPeerConnection. Audio calling has a mobile (RN)
// counterpart; video is web-only — the mobile app has no camera UI at all.
// No RN/InCallManager/platform branching here: browsers negotiate their own
// audio output device, so the mobile file's CallKit/InCallManager sequencing
// rules don't apply.
//
// TURN is required across different networks. Credentials come from:
//   GET {VITE_BASE_URL}/app/webrtc/ice-servers
//   Authorization: Bearer <access_token>
// Response: { data: { iceServers: [...], hasTurn?: boolean, ttl?: number } }
//
// Prefer that list for every call (same source as mobile). Only if the API
// is unreachable do we fall back to a minimal static STUN+TURN config — never
// Google STUN alone.
const EMERGENCY_FALLBACK_ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  {
    urls: 'turn:turn.vitals-signs.com:3478?transport=udp',
    username: 'vital-signs-ic-server',
    credential: '172-31-34-60@Aws',
  },
  {
    urls: 'turn:turn.vitals-signs.com:3478?transport=tcp',
    username: 'vital-signs-ic-server',
    credential: '172-31-34-60@Aws',
  },
  {
    urls: 'turns:turn.vitals-signs.com:443?transport=tcp',
    username: 'vital-signs-ic-server',
    credential: '172-31-34-60@Aws',
  },
];

const ICE_SERVERS_ENDPOINT = `${CONFIG.site.serverUrl}/app/webrtc/ice-servers`;
const ICE_SERVERS_FETCH_TIMEOUT_MS = 8000;

function iceServerHasTurn(servers) {
  return (servers || []).some((server) => {
    const urls = Array.isArray(server?.urls) ? server.urls : [server?.urls];
    return urls.some((url) => typeof url === 'string' && (url.startsWith('turn:') || url.startsWith('turns:')));
  });
}

function summarizeIceServers(servers) {
  return (servers || []).map((server) => {
    const urls = Array.isArray(server?.urls) ? server.urls : [server?.urls];
    return {
      urls,
      hasAuth: Boolean(server?.username && server?.credential),
    };
  });
}

function normalizeIceServers(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((server) => {
      if (!server) return null;
      const urls = server.urls ?? server.url;
      if (!urls) return null;
      const entry = { urls };
      if (server.username) entry.username = server.username;
      if (server.credential) entry.credential = server.credential;
      if (server.credentialType) entry.credentialType = server.credentialType;
      return entry;
    })
    .filter(Boolean);
}

/** Fresh per-call — credentials are short-lived. */
async function fetchBackendIceServers(accessToken) {
  if (!accessToken) {
    console.warn('[WebRTC] No access token for ICE servers — cannot call /app/webrtc/ice-servers');
    return null;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ICE_SERVERS_FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(ICE_SERVERS_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`status ${res.status}`);

    const body = await res.json();
    const iceServers = normalizeIceServers(body?.data?.iceServers ?? body?.iceServers);
    const hasTurn = body?.data?.hasTurn === true || iceServerHasTurn(iceServers);

    if (!iceServers.length) throw new Error('empty or malformed iceServers');

    console.log('[WebRTC] fetched ICE from API', {
      count: iceServers.length,
      hasTurn,
      ttl: body?.data?.ttl,
      servers: summarizeIceServers(iceServers),
    });

    if (!hasTurn) {
      console.warn('[WebRTC] API iceServers have no turn:/turns: entries — calls across networks will fail');
    }

    return iceServers;
  } catch (e) {
    const reason = e?.name === 'AbortError' ? `timed out after ${ICE_SERVERS_FETCH_TIMEOUT_MS}ms` : e;
    console.warn('[WebRTC] Backend ICE servers request failed:', reason);
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Resolve ICE config before creating RTCPeerConnection.
 * Uses the shared API list (same as mobile). Emergency fallback only if fetch fails.
 */
async function getIceServers(accessToken) {
  const fromBackend = await fetchBackendIceServers(accessToken);

  if (fromBackend?.length) {
    return fromBackend;
  }

  console.warn('[WebRTC] using emergency fallback ICE (API unavailable) — not Google STUN alone');
  return EMERGENCY_FALLBACK_ICE_SERVERS;
}

// Constrained rather than default/full-res — video relays through TURN cost
// real bandwidth against a limited monthly quota (see config-global.js), and
// a call doesn't need more than this to be usable.
const VIDEO_CONSTRAINTS = { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } };

export class WebRTCService {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.pc = null;
    this.localStream = null;
    this.remoteStream = null;
    this.remoteStreamFired = false;
    this.localCandidates = [];
  }

  async init({ video = false, accessToken } = {}) {
    // getUserMedia is only available in a secure context (HTTPS, or the literal
    // host "localhost"). Testing across two devices via a plain
    // http://<lan-ip>:5173 dev URL does NOT qualify, so this throws here with a
    // clear message instead of navigator.mediaDevices being undefined and
    // failing with an opaque "Cannot read properties of undefined" error.
    if (!window.isSecureContext) {
      throw new Error(
        'Microphone access requires a secure context (HTTPS or localhost). Calling will not work over a plain http:// LAN address — use HTTPS (or a tunnel like ngrok) to test across devices.'
      );
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('This browser does not support calling (getUserMedia unavailable).');
    }

    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: video ? VIDEO_CONSTRAINTS : false });
    } catch (e) {
      if (!video) throw e;
      // Camera denied/unavailable shouldn't take the mic down with it — degrade
      // to audio-only instead of failing the whole call. The hook downgrades
      // callMode and shows a non-fatal notice via onVideoUnavailable.
      console.warn('[WebRTC] video getUserMedia failed, falling back to audio-only:', e);
      this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      this.callbacks.onVideoUnavailable?.();
    }
    this.localStream.getTracks().forEach((t) => {
      t.enabled = true;
    });

    const iceServers = await getIceServers(accessToken);
    console.log('[WebRTC] applying iceServers to RTCPeerConnection:', summarizeIceServers(iceServers));
    this.pc = new RTCPeerConnection({
      iceServers,
      iceCandidatePoolSize: 4,
      bundlePolicy: 'max-bundle',
      rtcpMuxPolicy: 'require',
    });

    this.pc.addTransceiver('audio', {
      direction: 'sendrecv',
    });

    if (video) {
      this.pc.addTransceiver('video', {
        direction: 'sendrecv',
      });
    }

    this.localStream.getTracks().forEach((track) => {
      this.pc.addTrack(track, this.localStream);
    });

    this.pc.addEventListener('icecandidate', (event) => {
      if (!event.candidate) {
        console.log('[WebRTC] ICE gathering complete');
        return;
      }
      const plain = event.candidate.toJSON ? event.candidate.toJSON() : event.candidate;
      this.localCandidates.push(plain);
      const kind = plain.candidate?.includes(' typ relay ')
        ? 'relay'
        : plain.candidate?.includes(' typ srflx ')
          ? 'srflx'
          : plain.candidate?.includes(' typ host ')
            ? 'host'
            : 'other';
      console.log('[WebRTC] local ICE candidate:', kind);
      this.callbacks.onIceCandidate(plain);
    });

    this.pc.addEventListener('iceconnectionstatechange', () => {
      const iceState = this.pc?.iceConnectionState;
      console.log('[WebRTC] iceConnectionState:', iceState);
      if (iceState === 'connected' || iceState === 'completed' || iceState === 'failed') {
        this.logSelectedCandidatePair();
      }
      if (iceState === 'failed') {
        console.error('[WebRTC] ICE failed — TURN unreachable/auth or no shared path across NATs');
      }
    });

    this.pc.addEventListener('track', (event) => {
      if (!event.streams?.[0] || this.remoteStreamFired) return;
      this.remoteStreamFired = true;

      const stream = event.streams[0];
      this.remoteStream = stream;
      stream.getTracks().forEach((t) => {
        t.enabled = true;
      });

      this.callbacks.onRemoteStream(stream);
    });

    this.pc.addEventListener('connectionstatechange', () => {
      const state = this.pc?.connectionState;
      console.log('[WebRTC] connectionState:', state);
      if (state) this.callbacks.onConnectionStateChange?.(state);
      if (state === 'failed') this.logSelectedCandidatePair();
    });
  }

  // Logs which candidate pair actually got selected (host = direct P2P,
  // srflx = STUN-discovered public address, relay = TURN) — the single most
  // useful fact for diagnosing "connected but no audio".
  async logSelectedCandidatePair() {
    if (!this.pc) return;
    try {
      const stats = await this.pc.getStats();
      const pairs = [];
      stats.forEach((report) => {
        if (report.type === 'candidate-pair') {
          const local = stats.get(report.localCandidateId);
          const remote = stats.get(report.remoteCandidateId);
          pairs.push({
            state: report.state,
            localType: local?.candidateType,
            remoteType: remote?.candidateType,
            nominated: report.nominated,
          });
        }
      });
      console.log('[WebRTC] ICE candidate pairs:', pairs);
    } catch (e) {
      console.warn('[WebRTC] getStats error:', e);
    }
  }

  async createOffer({ waitForIce = true, iceWaitMs = 3000 } = {}) {
    if (!this.pc) throw new Error('PeerConnection not initialized');

    const offer = await this.pc.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: true,
    });

    await this.pc.setLocalDescription(offer);

    // When the callee is offline (FCM wake + replay), trickle ICE sent before
    // they connect is dropped. Embedding candidates in the offer SDP makes the
    // replayed incomingCall usable without those early iceCandidate events.
    if (waitForIce) {
      await this.waitForIceGathering(iceWaitMs);
    }

    return this.pc.localDescription || offer;
  }

  async createAnswer(remoteOffer, { waitForIce = true, iceWaitMs = 3000 } = {}) {
    if (!this.pc) throw new Error('PeerConnection not initialized');
    await this.pc.setRemoteDescription(new RTCSessionDescription(remoteOffer));
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);

    if (waitForIce) {
      await this.waitForIceGathering(iceWaitMs);
    }

    return this.pc.localDescription || answer;
  }

  waitForIceGathering(timeoutMs = 3000) {
    if (!this.pc) return Promise.resolve();
    if (this.pc.iceGatheringState === 'complete') return Promise.resolve();

    return new Promise((resolve) => {
      const done = () => {
        this.pc?.removeEventListener('icegatheringstatechange', onChange);
        clearTimeout(timer);
        resolve();
      };
      const onChange = () => {
        if (this.pc?.iceGatheringState === 'complete') done();
      };
      const timer = setTimeout(done, timeoutMs);
      this.pc.addEventListener('icegatheringstatechange', onChange);
    });
  }

  async setRemoteAnswer(answer) {
    if (!this.pc) return;
    await this.pc.setRemoteDescription(new RTCSessionDescription(answer));
  }

  getBufferedLocalCandidates() {
    return [...(this.localCandidates || [])];
  }

  async addIceCandidate(candidate) {
    if (!this.pc || !candidate) return;
    try {
      // Mobile/backends sometimes nest the payload as { candidate: RTCIceCandidateInit }
      // or send the init object directly. Normalize before addIceCandidate.
      const init =
        candidate?.candidate && typeof candidate.candidate === 'object'
          ? candidate.candidate
          : candidate?.candidate || candidate?.sdpMid || candidate?.sdpMLineIndex !== undefined
            ? candidate
            : null;

      if (!init || (typeof init.candidate === 'string' && init.candidate === '')) {
        // End-of-candidates marker — ignore
        return;
      }

      await this.pc.addIceCandidate(new RTCIceCandidate(init));
    } catch (e) {
      console.warn('[WebRTC] addIceCandidate error:', e, candidate);
    }
  }

  async restartIce() {
    if (!this.pc?.restartIce) return false;
    try {
      this.pc.restartIce();
      return true;
    } catch (e) {
      console.warn('[WebRTC] restartIce failed:', e);
      return false;
    }
  }

  toggleMute(muted) {
    this.localStream?.getAudioTracks().forEach((t) => {
      t.enabled = !muted;
    });
  }

  toggleCamera(cameraOff) {
    this.localStream?.getVideoTracks().forEach((t) => {
      t.enabled = !cameraOff;
    });
  }

  cleanup() {
    this.remoteStreamFired = false;
    this.localCandidates = [];
    this.localStream?.getTracks().forEach((t) => {
      t.enabled = false;
      t.stop();
    });
    this.pc?.close();
    this.pc = null;
    this.localStream = null;
    this.remoteStream = null;
  }
}
