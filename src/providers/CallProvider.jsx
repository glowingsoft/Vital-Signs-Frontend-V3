import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

import { useSocket } from 'src/hooks/useSocket';
import {
  IncomingCallDialog,
  OutgoingCallDialog,
  ActiveCallDialog,
  initiateCall,
  acceptCall as acceptCallService,
  rejectCall as rejectCallService,
  endCall as endCallService,
  cleanupCall,
  sendIceCandidate,
  handleIceCandidate,
  handleCallAnswer,
  toggleMicrophone,
  toggleCameraPeer as toggleCameraTrack,
  switchCamera,
} from 'src/sections/chat/webrtc';

// Caller doesn't wait forever for an answer.
const CALL_RING_TIMEOUT_MS = 45000;

// ----------------------------------------------------------------------

export const CallContext = createContext(undefined);

export function CallProvider({ children }) {
  const { socket } = useSocket();

  // Refs for preventing race conditions and cleanup
  const isCallActiveRef = useRef(false);
  const isCleaningUpRef = useRef(false);
  const ringTimeoutRef = useRef(null);

  // Mirrors of the state below, read from inside the socket listeners so
  // those listeners can be registered once per socket (not once per call)
  // without going stale.
  const incomingCallDataRef = useRef(null);
  const activeCallDataRef = useRef(null);
  const outgoingCallDataRef = useRef(null);

  // Call state
  const [showIncomingCall, setShowIncomingCall] = useState(false);
  const [showOutgoingCall, setShowOutgoingCall] = useState(false);
  const [showActiveCall, setShowActiveCall] = useState(false);
  const [incomingCallData, setIncomingCallDataState] = useState(null);
  const [outgoingCallData, setOutgoingCallDataState] = useState(null);
  const [activeCallData, setActiveCallDataState] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [callNotice, setCallNotice] = useState(null); // { message, severity }

  const setIncomingCallData = useCallback((data) => {
    incomingCallDataRef.current = data;
    setIncomingCallDataState(data);
  }, []);

  const setOutgoingCallData = useCallback((data) => {
    outgoingCallDataRef.current = data;
    setOutgoingCallDataState(data);
  }, []);

  const setActiveCallData = useCallback((updater) => {
    setActiveCallDataState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      activeCallDataRef.current = next;
      return next;
    });
  }, []);

  const clearRingTimeout = () => {
    if (ringTimeoutRef.current) {
      clearTimeout(ringTimeoutRef.current);
      ringTimeoutRef.current = null;
    }
  };

  // Fully tears down any in-progress or active call: stops media tracks,
  // closes the peer connection, and resets all UI state. Safe to call
  // even if no call is in progress.
  const resetCallUi = useCallback(
    (notice) => {
      clearRingTimeout();
      isCleaningUpRef.current = true;
      isCallActiveRef.current = false;

      cleanupCall();

      setShowActiveCall(false);
      setShowIncomingCall(false);
      setShowOutgoingCall(false);
      setActiveCallData(null);
      setIncomingCallData(null);
      setOutgoingCallData(null);
      setLocalStream(null);
      setRemoteStream(null);

      if (notice) setCallNotice(notice);

      // Allow new calls again on the next tick.
      isCleaningUpRef.current = false;
    },
    [setActiveCallData, setIncomingCallData, setOutgoingCallData]
  );

  const startCall = useCallback(
    async ({ targetUserId, name, avatar, callType }) => {
      if (!socket || !targetUserId || isCallActiveRef.current) return;

      isCallActiveRef.current = true;
      isCleaningUpRef.current = false;

      setOutgoingCallData({
        callType,
        remoteUserId: targetUserId,
        remoteUserName: name,
        remoteUserAvatar: avatar,
      });
      setShowOutgoingCall(true);

      try {
        const { stream } = await initiateCall({
          socket,
          targetUserId,
          callType,
          onIceCandidate: (candidate) => {
            sendIceCandidate({ socket, targetUserId, candidate });
          },
          onTrack: (incomingRemoteStream) => {
            setRemoteStream(new MediaStream(incomingRemoteStream.getTracks()));

            clearRingTimeout();
            setShowOutgoingCall(false);
            setShowActiveCall(true);
            setActiveCallData(
              (prev) =>
                prev || {
                  callType,
                  remoteUserId: targetUserId,
                  remoteUserName: name,
                  remoteUserAvatar: avatar,
                  startTime: Date.now(),
                }
            );
          },
          onConnectionStateChange: (connectionState) => {
            if (connectionState === 'failed' || connectionState === 'closed') {
              resetCallUi({ message: 'Call connection lost.', severity: 'error' });
            }
          },
        });

        setLocalStream(stream);
        // Give up if nobody answers within the timeout.
        clearRingTimeout();
        ringTimeoutRef.current = setTimeout(() => {
          if (isCallActiveRef.current && !activeCallDataRef.current) {
            endCallService({ socket, targetUserId });
            resetCallUi({ message: 'No answer.', severity: 'info' });
          }
        }, CALL_RING_TIMEOUT_MS);
      } catch (error) {
        console.error(`Error starting ${callType} call:`, error);
        resetCallUi({ message: 'Could not start the call. Check camera/microphone permissions.', severity: 'error' });
      }
    },
    [socket, resetCallUi, setActiveCallData, setOutgoingCallData]
  );

  const startAudioCall = useCallback(
    ({ targetUserId, name, avatar }) => startCall({ targetUserId, name, avatar, callType: 'audio' }),
    [startCall]
  );

  const startVideoCall = useCallback(
    ({ targetUserId, name, avatar }) => startCall({ targetUserId, name, avatar, callType: 'video' }),
    [startCall]
  );

  // Handle canceling an outgoing call before it's answered
  const handleCancelOutgoingCall = useCallback(() => {
    if (!socket) return;
    const targetUserId = outgoingCallDataRef.current?.remoteUserId;
    if (targetUserId) {
      endCallService({ socket, targetUserId });
    }
    resetCallUi();
  }, [socket, resetCallUi]);

  // Handle accepting an incoming call
  const acceptCall = useCallback(async () => {
    const currentIncomingCall = incomingCallDataRef.current;
    if (!socket || !currentIncomingCall || isCallActiveRef.current) return;

    isCallActiveRef.current = true;
    isCleaningUpRef.current = false;

    try {
      const { stream } = await acceptCallService({
        socket,
        callerId: currentIncomingCall.callerId,
        offer: currentIncomingCall.offer,
        callType: currentIncomingCall.callType || 'audio',
        onIceCandidate: (candidate) => {
          sendIceCandidate({ socket, targetUserId: currentIncomingCall.callerId, candidate });
        },
        onTrack: (incomingRemoteStream) => {
          setRemoteStream(new MediaStream(incomingRemoteStream.getTracks()));

          setShowActiveCall(true);
          setActiveCallData(
            (prev) =>
              prev || {
                callType: currentIncomingCall.callType || 'audio',
                remoteUserId: currentIncomingCall.callerId,
                remoteUserName: currentIncomingCall.callerName,
                remoteUserAvatar: currentIncomingCall.callerAvatar,
                startTime: Date.now(),
              }
          );
        },
        onConnectionStateChange: (connectionState) => {
          if (connectionState === 'failed' || connectionState === 'closed') {
            resetCallUi({ message: 'Call connection lost.', severity: 'error' });
          }
        },
      });

      setLocalStream(stream);
      setShowIncomingCall(false);
      setIncomingCallData(null);
    } catch (error) {
      console.error('Error accepting call:', error);
      resetCallUi({ message: 'Could not join the call. Check camera/microphone permissions.', severity: 'error' });
    }
  }, [socket, resetCallUi, setActiveCallData, setIncomingCallData]);

  // Handle rejecting an incoming call
  const rejectCall = useCallback(() => {
    const currentIncomingCall = incomingCallDataRef.current;
    if (!socket || !currentIncomingCall) return;

    rejectCallService({ socket, callerId: currentIncomingCall.callerId });
    isCallActiveRef.current = false;
    setShowIncomingCall(false);
    setIncomingCallData(null);
  }, [socket, setIncomingCallData]);

  // Handle ending an active (or outgoing) call, initiated locally
  const endCall = useCallback(() => {
    if (!socket) return;

    const targetUserId =
      activeCallDataRef.current?.remoteUserId ||
      outgoingCallDataRef.current?.remoteUserId ||
      incomingCallDataRef.current?.callerId;
    if (targetUserId) {
      endCallService({ socket, targetUserId });
    }

    resetCallUi();
  }, [socket, resetCallUi]);

  // Setup socket event listeners — bound once per socket instance (i.e. once
  // per login session), never re-bound when the selected conversation changes.
  useEffect(() => {
    if (!socket) return undefined;

    const onIncomingCall = (data) => {
      const currentIncoming = incomingCallDataRef.current;
      const currentActive = activeCallDataRef.current;

      if (currentIncoming?.callerId === data.callerId || currentActive?.remoteUserId === data.callerId) {
        return;
      }
      if (isCleaningUpRef.current || isCallActiveRef.current) {
        rejectCallService({ socket, callerId: data.callerId, busy: true });
        return;
      }

      // Detect call type from offer SDP (video calls have video in SDP)
      let isVideoCall;
      if (typeof data.isVideoCall !== 'undefined') {
        isVideoCall = data.isVideoCall === true || data.isVideoCall === '1' || data.isVideoCall === 'true';
      } else if (typeof data.callType !== 'undefined') {
        isVideoCall = data.callType === 'video';
      } else {
        isVideoCall = Boolean(data.offer?.sdp?.includes('m=video'));
      }

      setIncomingCallData({
        callerId: data.callerId,
        callerName: data.callerName,
        callerAvatar: data.callerAvatar,
        offer: data.offer,
        callType: isVideoCall ? 'video' : 'audio',
      });
      setShowIncomingCall(true);
    };

    const onCallAnswered = async (data) => {
      await handleCallAnswer({ answer: data.answer });
    };

    const onICECandidate = async (data) => {
      await handleIceCandidate(data.candidate);
    };

    const onCallAnsweredElsewhere = () => {
      setShowIncomingCall(false);
      setIncomingCallData(null);
    };

    const onCallRejected = (data) => {
      const isBusy = data?.reason === 'busy';
      resetCallUi({ message: isBusy ? 'They are on another call.' : 'Call declined.', severity: 'info' });
    };

    const onCallEnded = () => {
      resetCallUi();
    };

    socket.on('incomingCall', onIncomingCall);
    socket.on('callAnswered', onCallAnswered);
    socket.on('iceCandidate', onICECandidate);
    socket.on('callAnsweredElsewhere', onCallAnsweredElsewhere);
    socket.on('callRejected', onCallRejected);
    socket.on('callEnded', onCallEnded);

    return () => {
      socket.off('incomingCall', onIncomingCall);
      socket.off('callAnswered', onCallAnswered);
      socket.off('iceCandidate', onICECandidate);
      socket.off('callAnsweredElsewhere', onCallAnsweredElsewhere);
      socket.off('callRejected', onCallRejected);
      socket.off('callEnded', onCallEnded);

      if (isCallActiveRef.current) {
        const targetUserId =
          activeCallDataRef.current?.remoteUserId ||
          outgoingCallDataRef.current?.remoteUserId ||
          incomingCallDataRef.current?.callerId;
        if (targetUserId) {
          endCallService({ socket, targetUserId });
        } else {
          cleanupCall();
        }
      }
      clearRingTimeout();
      isCallActiveRef.current = false;
      isCleaningUpRef.current = true;
    };
  }, [socket, resetCallUi, setIncomingCallData]);

  const isInCall = showIncomingCall || showOutgoingCall || showActiveCall;
  const callState = showIncomingCall ? 'incoming' : showOutgoingCall ? 'outgoing' : showActiveCall ? 'active' : 'idle';

  const memoizedValue = useMemo(
    () => ({
      startAudioCall,
      startVideoCall,
      acceptCall,
      rejectCall,
      endCall,
      mute: toggleMicrophone,
      toggleCamera: toggleCameraTrack,
      switchCamera,
      isInCall,
      callState,
    }),
    [startAudioCall, startVideoCall, acceptCall, rejectCall, endCall, isInCall, callState]
  );

  return (
    <CallContext.Provider value={memoizedValue}>
      {children}

      <IncomingCallDialog
        open={showIncomingCall}
        callerId={incomingCallData?.callerId}
        callerName={incomingCallData?.callerName}
        callerAvatar={incomingCallData?.callerAvatar}
        callType={incomingCallData?.callType}
        onAccept={acceptCall}
        onReject={rejectCall}
      />

      <OutgoingCallDialog
        open={showOutgoingCall}
        calleeName={outgoingCallData?.remoteUserName}
        calleeAvatar={outgoingCallData?.remoteUserAvatar}
        callType={outgoingCallData?.callType}
        onCancel={handleCancelOutgoingCall}
      />

      <ActiveCallDialog
        open={showActiveCall}
        callType={activeCallData?.callType}
        remoteUserId={activeCallData?.remoteUserId}
        remoteUserName={activeCallData?.remoteUserName}
        remoteUserAvatar={activeCallData?.remoteUserAvatar}
        socket={socket}
        localStream={localStream}
        remoteStream={remoteStream}
        callStartTime={activeCallData?.startTime}
        onEndCall={endCall}
        onToggleMic={toggleMicrophone}
        onToggleCamera={toggleCameraTrack}
        onSwitchCamera={switchCamera}
      />

      <Snackbar
        open={!!callNotice}
        autoHideDuration={4000}
        onClose={() => setCallNotice(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={callNotice?.severity || 'info'} onClose={() => setCallNotice(null)} variant="filled">
          {callNotice?.message}
        </Alert>
      </Snackbar>
    </CallContext.Provider>
  );
}
