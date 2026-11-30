import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import { useMockedUser } from 'src/auth/hooks';
import { disconnectSocket, getSocket } from 'src/utils/socket';

// ----------------------------------------------------------------------

export const SocketContext = createContext(undefined);

// Connects once per logged-in user via a module singleton. StrictMode remounts
// and token refreshes must NEVER open a second connection.
export function SocketProvider({ children }) {
  const { user } = useMockedUser();
  const userId = user?._id || user?.id;
  const accessToken = user?.access_token;

  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!userId) {
      disconnectSocket();
      setSocket(null);
      setConnected(false);
      return undefined;
    }

    const activeSocket = getSocket(userId, accessToken);
    setSocket(activeSocket);
    setConnected(activeSocket.connected);

    const handleConnect = () => {
      setConnected(true);
      console.log('[Socket] connected as', userId, '→', activeSocket.io?.uri, '| id:', activeSocket.id);
    };

    const handleDisconnect = (reason) => {
      setConnected(false);
      console.warn('[Socket] disconnected:', reason);
    };

    const handleConnectError = (error) => {
      console.error('[Socket] connection error:', error?.message || error);
    };

    const handleAnyEvent = (event, ...args) => {
      if (import.meta.env.DEV) {
        console.log('[Socket] received event:', event, ...args);
      }
    };

    activeSocket.on('connect', handleConnect);
    activeSocket.on('disconnect', handleDisconnect);
    activeSocket.on('connect_error', handleConnectError);
    if (import.meta.env.DEV) activeSocket.onAny(handleAnyEvent);

    if (activeSocket.connected) {
      handleConnect();
    }

    return () => {
      // Remove this provider instance's listeners only — do NOT disconnect.
      // Disconnecting here is what StrictMode / HMR used to use to spawn
      // duplicate sockets (live=2..4) and race busyCall on incomingCall.
      activeSocket.off('connect', handleConnect);
      activeSocket.off('disconnect', handleDisconnect);
      activeSocket.off('connect_error', handleConnectError);
      if (import.meta.env.DEV) activeSocket.offAny(handleAnyEvent);
    };
  }, [userId, accessToken]);

  const joinConversation = useCallback((conversationId) => {
    if (!socket || !conversationId) return;
    socket.emit('joinConversation', { conversationId });
  }, [socket]);

  const leaveConversation = useCallback((conversationId) => {
    if (!socket || !conversationId) return;
    socket.emit('leaveConversation', { conversationId });
  }, [socket]);

  const memoizedValue = useMemo(
    () => ({ socket, connected, joinConversation, leaveConversation }),
    [socket, connected, joinConversation, leaveConversation]
  );

  return <SocketContext.Provider value={memoizedValue}>{children}</SocketContext.Provider>;
}
