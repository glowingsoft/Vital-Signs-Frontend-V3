import { createContext, useMemo } from 'react';
import { useSocket } from 'src/hooks/useSocket';
import { useMockedUser } from 'src/auth/hooks';
import { ChatCallScreen } from 'src/sections/chat/webrtc/chat-call-screen';
import { useCallSignaling } from 'src/sections/chat/webrtc/use-calling-signaling';

export const CallContext = createContext(null);

export function CallProvider({ children }) {
  const { socket, connected } = useSocket();
  const { user } = useMockedUser();

  const {
    callState,
    peer,
    callMode,
    remoteStream,
    localStream,
    isMuted,
    isCameraOff,
    errorMessage,
    noticeMessage,
    isCallActive,
    startCall,
    acceptCall,
    hangUp,
    toggleMute,
    toggleCamera,
  } = useCallSignaling({ socket, connected, accessToken: user?.access_token });

  const value = useMemo(
    () => ({
      startCall,
      acceptCall,
      hangUp,
      toggleMute,
      toggleCamera,
      callState,
      isCallActive,
    }),
    [startCall, acceptCall, hangUp, toggleMute, toggleCamera, callState, isCallActive]
  );

  return (
    <CallContext.Provider value={value}>
      {children}

      <ChatCallScreen
        open={callState !== 'idle'}
        mode={callMode}
        phase={callState}
        otherUser={peer}
        remoteStream={remoteStream}
        localStream={localStream}
        isMuted={isMuted}
        isCameraOff={isCameraOff}
        errorMessage={errorMessage}
        noticeMessage={noticeMessage}
        onToggleMute={toggleMute}
        onToggleCamera={toggleCamera}
        onClose={hangUp}
        onAccept={acceptCall}
        onDecline={hangUp}
      />
    </CallContext.Provider>
  );
}
