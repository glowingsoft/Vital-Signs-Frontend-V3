import { io } from 'socket.io-client';

import { CONFIG } from 'src/config-global';

// Module-level singleton — one browser tab must never open multiple
// socket.io connections for the same user. Duplicate sockets cause the
// backend to deliver incomingCall to N sockets; one handler accepts while
// another emits busyCall and kills the call.
let sharedSocket = null;
let sharedUserId = null;

function buildAuth(subjectId, accessToken) {
  return accessToken
    ? {
        token: accessToken,
        subjectId: String(subjectId),
        device_type: 'web',
      }
    : {
        subjectId: String(subjectId),
        device_type: 'web',
      };
}

/**
 * Returns the shared socket for this tab. Creates it once per userId and
 * reconnects if needed. Safe to call from StrictMode remounts.
 */
export function getSocket(subjectId, accessToken) {
  const id = String(subjectId);

  if (sharedSocket && sharedUserId === id) {
    sharedSocket.auth = buildAuth(id, accessToken);
    sharedSocket.io.opts.query = {
      subjectId: id,
      device_type: 'web',
    };
    if (!sharedSocket.connected && !sharedSocket.active) {
      sharedSocket.connect();
    }
    return sharedSocket;
  }

  if (sharedSocket) {
    sharedSocket.removeAllListeners();
    sharedSocket.disconnect();
    sharedSocket = null;
    sharedUserId = null;
  }

  sharedUserId = id;
  sharedSocket = io(CONFIG.site.socketUrl, {
    autoConnect: false,
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    timeout: 20000,
    query: {
      subjectId: id,
      device_type: 'web',
    },
    auth: buildAuth(id, accessToken),
  });

  sharedSocket.connect();
  return sharedSocket;
}

/** Tear down the singleton (logout / account switch). */
export function disconnectSocket() {
  if (!sharedSocket) return;
  sharedSocket.removeAllListeners();
  sharedSocket.disconnect();
  sharedSocket = null;
  sharedUserId = null;
}

export function getSharedSocket() {
  return sharedSocket;
}

/** @deprecated Prefer getSocket — kept for any leftover imports */
export const createSocket = getSocket;
