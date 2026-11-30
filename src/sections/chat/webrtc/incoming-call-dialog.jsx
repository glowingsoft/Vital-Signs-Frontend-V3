import { useState, useEffect } from 'react';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { useRingtone } from './use-ringtone';

// Styled components
const CallDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: theme.spacing(2),
    padding: theme.spacing(3),
    maxWidth: 400,
    width: '90%',
  },
}));

const CallerAvatar = styled(Avatar)(({ theme }) => ({
  width: 120,
  height: 120,
  mb: theme.spacing(2),
}));

const CallButton = styled(Button)(({ theme }) => ({
  width: 64,
  height: 64,
  borderRadius: '50%',
  minWidth: 'auto',
  '&:hover': {
    transform: 'scale(1.1)',
  },
  '&.Mui-disabled': {
    opacity: 0.6,
  },
  transition: 'transform 0.2s',
}));

export function IncomingCallDialog({ open, callerId, callerName, callerAvatar, callType = 'audio', onAccept, onReject }) {
  // Tracks which action the user tapped, so we can disable both buttons
  // and show a spinner instead of allowing a double-tap / double-accept.
  const [processingAction, setProcessingAction] = useState(null); // null | 'accept' | 'reject'
  useRingtone('incoming', open);
  useEffect(() => {
    if (open) {
      setProcessingAction(null);
    }
  }, [open]);

  const handleAccept = async () => {
    if (processingAction) return;
    setProcessingAction('accept');
    try {
      if (onAccept) await onAccept();
    } finally {
      // Dialog is expected to close once accepted; reset defensively
      // in case it doesn't (e.g. accept failed upstream).
      setProcessingAction(null);
    }
  };

  const handleReject = () => {
    if (processingAction) return;
    setProcessingAction('reject');
    if (onReject) onReject();
  };

  return (
    <CallDialog open={open} disableEscapeKeyDown fullWidth>
      <DialogContent sx={{ textAlign: 'center', pb: 3 }}>
        <Stack alignItems="center" spacing={2}>
          {/* Caller Avatar */}
          <CallerAvatar src={callerAvatar} alt={callerName}>
            {callerName?.charAt(0) || 'U'}
          </CallerAvatar>

          {/* Caller Info */}
          <Typography variant="h5" fontWeight={600}>
            {callerName || 'Unknown Caller'}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {callType === 'video' ? 'Video Call' : 'Audio Call'}
          </Typography>

          {/* Call Type Icon */}
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              bgcolor: callType === 'video' ? 'primary.light' : 'success.light',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mt: 2,
            }}
          >
            <Iconify
              icon={callType === 'video' ? 'material-symbols:video-call' : 'material-symbols:call'}
              width={40}
              sx={{ color: callType === 'video' ? 'primary.main' : 'success.main' }}
            />
          </Box>

          {/* Action Buttons */}
          <Stack direction="row" spacing={4} sx={{ mt: 4 }}>
            {/* Reject Button */}
            <Stack alignItems="center" spacing={1}>
              <CallButton variant="contained" color="error" onClick={handleReject} disabled={!!processingAction} aria-label="Reject call">
                {processingAction === 'reject' ? (
                  <CircularProgress size={22} sx={{ color: '#fff' }} />
                ) : (
                  <Iconify icon="ph:phone-disconnect-thin" width={28} sx={{ color: '#fff' }} />
                )}
              </CallButton>
              <Typography variant="caption" color="text.secondary">
                Decline
              </Typography>
            </Stack>

            {/* Accept Button */}
            <Stack alignItems="center" spacing={1}>
              <CallButton
                variant="contained"
                sx={{ bgcolor: 'success.main', '&:hover': { bgcolor: 'success.dark' } }}
                onClick={handleAccept}
                disabled={!!processingAction}
                aria-label="Accept call"
              >
                {processingAction === 'accept' ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : <Iconify icon="ph:phone-incoming" width={28} sx={{ color: '#fff' }} />}
              </CallButton>
              <Typography variant="caption" color="text.secondary">
                Accept
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </DialogContent>
    </CallDialog>
  );
}
