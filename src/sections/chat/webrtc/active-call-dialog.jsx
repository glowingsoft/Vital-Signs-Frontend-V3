import { useState, useEffect, forwardRef } from 'react';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';

import {
  requestSwitchToVideo,
  cancelSwitchToVideoRequest,
  acceptSwitchToVideoRequest,
  declineSwitchToVideoRequest,
  completeSwitchToVideoAsRequester,
  handleRenegotiateOffer,
  handleRenegotiateAnswer,
} from './callService';

// Styled components
const CallDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: theme.spacing(2),
    padding: theme.spacing(3),
    maxWidth: 450,
    width: '90%',
  },
}));

const VideoContainer = styled(Box)(({ theme }) => ({
  position: 'relative',
  width: '100%',
  aspectRatio: '4/3',
  borderRadius: theme.spacing(2),
  overflow: 'hidden',
  backgroundColor: theme.palette.grey[900],
  marginBottom: theme.spacing(2),
}));

const VideoElement = forwardRef(({ style, ...props }, ref) => (
  <video
    ref={ref}
    {...props}
    style={{
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      background: '#000',
      ...style,
    }}
  />
));

const LocalVideoPreview = styled(Box)(({ theme }) => ({
  position: 'absolute',
  bottom: theme.spacing(1),
  right: theme.spacing(1),
  width: 100,
  height: 75,
  borderRadius: theme.spacing(1),
  overflow: 'hidden',
  backgroundColor: theme.palette.grey[700],
  border: `2px solid ${theme.palette.common.white}`,
}));

const ControlButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'error',
})(({ theme, error }) => ({
  width: 56,
  height: 56,
  borderRadius: '50%',
  backgroundColor: error ? theme.palette.error.main : theme.palette.grey[300],
  color: error ? theme.palette.common.white : theme.palette.grey[800],
  transition: 'all .2s ease',

  '& svg': {
    color: 'inherit',
  },

  '&:hover': {
    backgroundColor: error ? theme.palette.error.dark : theme.palette.grey[400],
    color: theme.palette.common.white,
    transform: 'scale(1.05)',
  },

  '&.active': {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.common.white,
  },

  '&.Mui-disabled': {
    opacity: 0.5,
  },
}));

// ADDED — banner shown while a switch-to-video request is pending in
// either direction, overlaid on top of whichever view (audio/video) is active.
const SwitchBanner = styled(Box)(({ theme }) => ({
  position: 'absolute',
  left: theme.spacing(2),
  right: theme.spacing(2),
  bottom: theme.spacing(2),
  zIndex: 2,
  backgroundColor: 'rgba(0,0,0,0.75)',
  borderRadius: theme.spacing(1.5),
  padding: theme.spacing(1.5, 2),
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

export function ActiveCallDialog({
  open,
  callType = 'audio',
  remoteUserId,
  remoteUserName,
  remoteUserAvatar,
  socket, // ADDED — required for the switch-to-video request/accept handshake
  localStream,
  remoteStream,
  callStartTime,
  onEndCall,
  onToggleMic,
  onToggleCamera,
  onSwitchCamera,
}) {
  const [duration, setDuration] = useState(0);
  const [isMicOn, setIsMicOn] = useState(true);
  // isCameraOn can't be initialized from callType because the component is always
  // mounted (just open=false), so useState runs once when callType is still undefined.
  const [isCameraOn, setIsCameraOn] = useState(false);

  // ADDED — whether the call is CURRENTLY showing video. Starts equal to
  // callType === 'video', but can flip to true mid-call once a switch
  // request is accepted and renegotiation completes. This is what the
  // render branch below checks instead of the raw `callType` prop.
  const [isVideoActive, setIsVideoActive] = useState(callType === 'video');

  // ADDED — 'idle' | 'requesting' (we asked, waiting on them) |
  // 'incoming' (they asked, waiting on us)
  const [switchStatus, setSwitchStatus] = useState('idle');

  // ⚠️ THE FIX ⚠️
  // Instead of plain refs, we keep the actual DOM nodes in state and attach them
  // via callback refs. MUI's <Dialog> mounts these <video>/<audio> nodes through a
  // portal on a different tick than when `open`/streams change, so a normal
  // useEffect keyed on [open, stream] would often run while ref.current was still
  // null, bail out, and never re-run — the stream only appeared after an HMR save.
  //
  // By making the node itself a dependency, each binding effect re-runs the moment
  // the element actually mounts, regardless of the order of open / callType / streams.
  const [localVideoEl, setLocalVideoEl] = useState(null);
  const [remoteVideoEl, setRemoteVideoEl] = useState(null);
  const [remoteAudioEl, setRemoteAudioEl] = useState(null);

  const isConnecting = !remoteStream;

  // Duration timer — reset to 0 whenever open/callStartTime changes so stale
  // duration from a previous call never bleeds into the next one.
  useEffect(() => {
    setDuration(0);
    if (!open || !callStartTime) return undefined;
    const interval = setInterval(() => {
      setDuration(Math.floor((Date.now() - callStartTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [open, callStartTime]);

  // Sync camera-on / video-active state each time a new call opens.
  // Must be an effect (not useState initial value) because this component stays
  // mounted with open=false between calls, so useState only runs once.
  useEffect(() => {
    if (open) {
      setIsCameraOn(callType === 'video');
      setIsVideoActive(callType === 'video'); // ADDED
      setSwitchStatus('idle'); // ADDED — fresh call, no pending switch request
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Bind LOCAL stream — runs whenever the element mounts OR the stream/open changes.
  useEffect(() => {
    const video = localVideoEl;
    if (!video) return undefined;

    if (!open || !localStream) {
      video.srcObject = null;
      return undefined;
    }

    video.srcObject = localStream;
    video.muted = true;
    video.autoplay = true;
    video.playsInline = true;

    video.play().catch((err) => {
      console.error('Local video play failed', err);
    });

    return undefined;
  }, [localVideoEl, open, localStream]);

  // Bind REMOTE stream to the <video> element.
  useEffect(() => {
    const video = remoteVideoEl;
    if (!video) return undefined;
    console.log('remoteVideoEl effect running, open:', open, 'remoteStream:', remoteStream);
    if (!open || !remoteStream) {
      video.pause();
      video.srcObject = null;
      return undefined;
    }
    console.log(remoteStream.getTracks(), 'tracks on remoteStream');
    video.srcObject = remoteStream;
    // FIXED — was setting video.muted = false here. The remote <video> and
    // the dedicated hidden <audio> element (below) were both bound to the
    // same remoteStream, so both were playing the same audio track at once —
    // that's either audible doubling/echo, or in some browsers one of the
    // two silently loses the fight over the track and produces no sound at
    // all. The <audio> element is the single intended source of sound for
    // both audio and video calls; the video element stays muted always.
    video.volume = 1;
    video.autoplay = true;
    video.playsInline = true;

    const tryPlay = () => video.play().catch(console.error);
    video.onloadedmetadata = tryPlay;
    // Metadata may already be available if srcObject was set before, so try now too.
    tryPlay();

    return () => {
      video.onloadedmetadata = null;
    };
  }, [remoteVideoEl, open, remoteStream]);

  // Bind REMOTE stream to the dedicated hidden <audio> element.
  // (A muted <video> won't play sound, and for audio-only calls no <video> exists.)
  useEffect(() => {
    const audio = remoteAudioEl;
    if (!audio) return undefined;

    if (!open || !remoteStream) {
      audio.pause();
      audio.srcObject = null;
      return undefined;
    }

    audio.srcObject = remoteStream;
    audio.autoplay = true;
    audio.volume = 1;
    audio.muted = false;

    const tryPlay = () => audio.play().catch(console.error);
    audio.onloadedmetadata = tryPlay;
    tryPlay();

    return () => {
      audio.onloadedmetadata = null;
    };
  }, [remoteAudioEl, open, remoteStream]);

  // ── ADDED — switch-to-video socket listeners ────────────────────────────
  useEffect(() => {
    if (!open || !socket || !remoteUserId) return undefined;

    const activateVideo = () => {
      setIsVideoActive(true);
      setIsCameraOn(true);
    };

    const onSwitchRequest = ({ fromUserId } = {}) => {
      if (fromUserId && String(fromUserId) !== String(remoteUserId)) return;
      if (isVideoActive) return; // already video, ignore stray request
      setSwitchStatus('incoming');
    };

    const onSwitchAccepted = async ({ fromUserId } = {}) => {
      if (fromUserId && String(fromUserId) !== String(remoteUserId)) return;
      try {
        await completeSwitchToVideoAsRequester({ socket, targetUserId: remoteUserId });
        // We wait for renegotiateAnswer before activating video — see below.
      } catch (err) {
        console.error('[ActiveCallDialog] switch-to-video (requester) failed:', err);
        setSwitchStatus('idle');
      }
    };

    const onSwitchDeclined = ({ fromUserId } = {}) => {
      if (fromUserId && String(fromUserId) !== String(remoteUserId)) return;
      setSwitchStatus('idle');
    };

    const onSwitchCancelled = ({ fromUserId } = {}) => {
      if (fromUserId && String(fromUserId) !== String(remoteUserId)) return;
      setSwitchStatus('idle');
    };

    const onRenegotiateOffer = async ({ offer, fromUserId } = {}) => {
      if (fromUserId && String(fromUserId) !== String(remoteUserId)) return;
      try {
        await handleRenegotiateOffer({ socket, targetUserId: remoteUserId, offer });
        activateVideo();
      } catch (err) {
        console.error('[ActiveCallDialog] handleRenegotiateOffer failed:', err);
      }
    };

    const onRenegotiateAnswer = async ({ answer, fromUserId } = {}) => {
      if (fromUserId && String(fromUserId) !== String(remoteUserId)) return;
      try {
        await handleRenegotiateAnswer({ answer });
        activateVideo();
        setSwitchStatus('idle');
      } catch (err) {
        console.error('[ActiveCallDialog] handleRenegotiateAnswer failed:', err);
      }
    };

    socket.on('switchToVideoRequest', onSwitchRequest);
    socket.on('switchToVideoAccepted', onSwitchAccepted);
    socket.on('switchToVideoDeclined', onSwitchDeclined);
    socket.on('switchToVideoCancelled', onSwitchCancelled);
    socket.on('renegotiateOffer', onRenegotiateOffer);
    socket.on('renegotiateAnswer', onRenegotiateAnswer);

    return () => {
      socket.off('switchToVideoRequest', onSwitchRequest);
      socket.off('switchToVideoAccepted', onSwitchAccepted);
      socket.off('switchToVideoDeclined', onSwitchDeclined);
      socket.off('switchToVideoCancelled', onSwitchCancelled);
      socket.off('renegotiateOffer', onRenegotiateOffer);
      socket.off('renegotiateAnswer', onRenegotiateAnswer);
    };
  }, [open, socket, remoteUserId, isVideoActive]);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleMic = () => {
    const newState = !isMicOn;
    setIsMicOn(newState);
    if (onToggleMic) onToggleMic(newState);
  };

  const handleToggleCamera = () => {
    const newState = !isCameraOn;
    setIsCameraOn(newState);
    if (onToggleCamera) onToggleCamera(newState);
  };

  const handleSwitchCamera = () => {
    if (onSwitchCamera) onSwitchCamera();
  };

  const handleEndCall = () => {
    if (onEndCall) onEndCall();
  };

  // ADDED — ask the other party to switch this audio call to video.
  const handleRequestSwitchToVideo = () => {
    if (isVideoActive || switchStatus !== 'idle' || !socket || !remoteUserId) return;
    setSwitchStatus('requesting');
    requestSwitchToVideo({ socket, targetUserId: remoteUserId });
  };

  const handleCancelSwitchRequest = () => {
    setSwitchStatus('idle');
    if (socket && remoteUserId) {
      cancelSwitchToVideoRequest({ socket, targetUserId: remoteUserId });
    }
  };

  const handleAcceptSwitch = () => {
    setSwitchStatus('idle');
    if (socket && remoteUserId) {
      acceptSwitchToVideoRequest({ socket, targetUserId: remoteUserId });
    }
  };

  const handleDeclineSwitch = () => {
    setSwitchStatus('idle');
    if (socket && remoteUserId) {
      declineSwitchToVideoRequest({ socket, targetUserId: remoteUserId });
    }
  };

  // ADDED — the pending-switch banner, shown over either view.
  const renderSwitchBanner = () => {
    if (switchStatus === 'requesting') {
      return (
        <SwitchBanner>
          <Typography variant="body2" color="common.white">
            Waiting for {remoteUserName || 'them'} to accept video…
          </Typography>
          <Button size="small" variant="text" onClick={handleCancelSwitchRequest} sx={{ color: 'common.white', textDecoration: 'underline' }}>
            Cancel
          </Button>
        </SwitchBanner>
      );
    }
    if (switchStatus === 'incoming') {
      return (
        <SwitchBanner>
          <Typography variant="body2" color="common.white">
            {remoteUserName || 'They'} wants to switch to video
          </Typography>
          <Stack direction="row" spacing={1.5}>
            <Button size="small" variant="contained" color="inherit" onClick={handleDeclineSwitch}>
              Decline
            </Button>
            <Button size="small" variant="contained" color="primary" onClick={handleAcceptSwitch}>
              Accept
            </Button>
          </Stack>
        </SwitchBanner>
      );
    }
    return null;
  };

  const renderAudioCall = () => (
    <Stack alignItems="center" spacing={3} sx={{ py: 3, position: 'relative' }}>
      {/* Remote User Avatar */}
      <Avatar src={remoteUserAvatar} alt={remoteUserName} sx={{ width: 150, height: 150 }}>
        {remoteUserName?.charAt(0) || 'U'}
      </Avatar>

      {/* User Info */}
      <Typography variant="h5" fontWeight={600}>
        {remoteUserName || 'Unknown'}
      </Typography>

      {/* Duration / connecting state */}
      <Typography variant="body2" color="text.secondary">
        {isConnecting ? 'Connecting…' : formatDuration(duration)}
      </Typography>

      {/* Audio Wave Animation */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          height: 40,
          mt: 2,
        }}
      >
        {[...Array(5)].map((_, i) => (
          <Box
            key={i}
            sx={{
              width: 4,
              bgcolor: 'primary.main',
              borderRadius: 2,
              animation: 'pulse 1s ease-in-out infinite',
              animationDelay: `${i * 0.1}s`,
              '@keyframes pulse': {
                '0%, 100%': { height: 8 },
                '50%': { height: 32 },
              },
            }}
          />
        ))}
      </Box>

      {/* ADDED — offer to switch, only once connected and idle */}
      {!isConnecting && switchStatus === 'idle' && (
        <Button variant="outlined" size="small" startIcon={<Iconify icon="material-symbols:video-call" width={18} />} onClick={handleRequestSwitchToVideo}>
          Switch to Video
        </Button>
      )}
    </Stack>
  );

  const renderVideoCall = () => (
    <Stack spacing={2} sx={{ position: 'relative' }}>
      {/* Remote Video */}
      <VideoContainer>
        <VideoElement ref={setRemoteVideoEl} autoPlay playsInline muted />
        {/* If no remote stream, show avatar + connecting state */}
        {!remoteStream && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'grey.800',
            }}
          >
            <Stack alignItems="center" spacing={1}>
              <Avatar src={remoteUserAvatar} alt={remoteUserName} sx={{ width: 80, height: 80 }}>
                {remoteUserName?.charAt(0) || 'U'}
              </Avatar>
              <Typography variant="body2" color="common.white">
                {remoteUserName || 'Unknown'}
              </Typography>
              <Typography variant="caption" color="grey.400">
                Connecting…
              </Typography>
            </Stack>
          </Box>
        )}
      </VideoContainer>

      {/* Local Video Preview — element stays mounted at all times so the
          srcObject binding survives camera on/off toggles; we just
          cover it with an overlay when the camera is off. */}
      {isVideoActive && (
        <LocalVideoPreview>
          <VideoElement
            ref={setLocalVideoEl}
            autoPlay
            playsInline
            muted={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: 'scaleX(-1)',
              visibility: isCameraOn ? 'visible' : 'hidden',
            }}
          />
          {!isCameraOn && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'grey.700',
              }}
            >
              <Iconify icon="tabler:camera-off" width={20} sx={{ color: '#fff' }} />
            </Box>
          )}
        </LocalVideoPreview>
      )}

      {/* Duration / connecting state */}
      <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
        {isConnecting ? 'Connecting…' : formatDuration(duration)}
      </Typography>
    </Stack>
  );

  return (
    <CallDialog open={open} disableEscapeKeyDown fullWidth>
      <DialogContent sx={{ pb: 3, position: 'relative' }}>
        <Stack spacing={2}>
          {/* Hidden audio element: carries remote audio for BOTH audio and
              video calls (a muted <video> tag won't otherwise play sound). */}
          <audio ref={setRemoteAudioEl} autoPlay style={{ display: 'none' }} />

          {/* Video or Audio View — driven by isVideoActive, not the raw
              callType prop, so a mid-call switch flips this automatically. */}
          {isVideoActive ? renderVideoCall() : renderAudioCall()}

          {renderSwitchBanner()}

          {/* Call Controls */}
          <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 2 }}>
            {/* Microphone Toggle */}
            <Stack alignItems="center" spacing={0.5}>
              <ControlButton onClick={handleToggleMic} className={isMicOn ? '' : 'active'} aria-label={isMicOn ? 'Mute microphone' : 'Unmute microphone'}>
                <Iconify icon={isMicOn ? 'mdi:microphone' : 'mdi:microphone-off'} width={24} sx={{ color: isMicOn ? 'grey.800' : '#fff' }} />
              </ControlButton>
              <Typography variant="caption" color="text.secondary">
                {isMicOn ? 'Mute' : 'Unmute'}
              </Typography>
            </Stack>

            {/* Camera Toggle (only once video is active) */}
            {isVideoActive && (
              <Stack alignItems="center" spacing={0.5}>
                <ControlButton onClick={handleToggleCamera} className={isCameraOn ? '' : 'active'} aria-label={isCameraOn ? 'Turn off camera' : 'Turn on camera'}>
                  <Iconify icon={isCameraOn ? 'tabler:camera' : 'tabler:camera-off'} width={24} sx={{ color: isCameraOn ? 'grey.800' : '#fff' }} />
                </ControlButton>
                <Typography variant="caption" color="text.secondary">
                  {isCameraOn ? 'Camera Off' : 'Camera On'}
                </Typography>
              </Stack>
            )}

            {/* Switch Camera (only for video calls when camera is on) */}
            {/* {isVideoActive && isCameraOn && (
              <Stack alignItems="center" spacing={0.5}>
                <ControlButton onClick={handleSwitchCamera} aria-label="Switch camera">
                  <Iconify icon="ri:camera-switch-line" width={24} sx={{ color: 'grey.800' }} />
                </ControlButton>
                <Typography variant="caption" color="text.secondary">
                  Switch
                </Typography>
              </Stack>
            )} */}

            {/* End Call */}
            <Stack alignItems="center" spacing={0.5}>
              <ControlButton color="error" onClick={handleEndCall} aria-label="End call">
                <Iconify icon="ph:phone-disconnect-thin" width={24} sx={{ color: '#fff' }} />
              </ControlButton>
              <Typography variant="caption" color="text.secondary">
                End
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </DialogContent>
    </CallDialog>
  );
}
