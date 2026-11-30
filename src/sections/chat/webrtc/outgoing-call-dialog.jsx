import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { useRingtone } from './use-ringtone';

const CallDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: theme.spacing(2),
    padding: theme.spacing(3),
    maxWidth: 400,
    width: '90%',
  },
}));

const CalleeAvatar = styled(Avatar)(({ theme }) => ({
  width: 120,
  height: 120,
  mb: theme.spacing(2),
}));

const CancelButton = styled(IconButton)(({ theme }) => ({
  width: 64,
  height: 64,
  borderRadius: '50%',
  backgroundColor: theme.palette.error.main,
  color: theme.palette.common.white,
  transition: 'all 0.2s ease',

  '&:hover': {
    backgroundColor: theme.palette.error.dark,
    transform: 'scale(1.05)',
  },

  '& svg': {
    color: 'inherit',
  },
}));

/**
 * Shown to the caller between hitting "Call" and the callee answering.
 * Gives visible feedback (ringing) and a way to cancel the call.
 */
export function OutgoingCallDialog({ open, calleeName, calleeAvatar, callType = 'audio', onCancel }) {
  useRingtone('outgoing', open);
  const handleCancel = () => {
    if (onCancel) onCancel();
  };

  return (
    <CallDialog open={open} disableEscapeKeyDown fullWidth>
      <DialogContent sx={{ textAlign: 'center', pb: 3 }}>
        <Stack alignItems="center" spacing={2}>
          <CalleeAvatar src={calleeAvatar} alt={calleeName}>
            {calleeName?.charAt(0) || 'U'}
          </CalleeAvatar>

          <Typography variant="h5" fontWeight={600}>
            {calleeName || 'Unknown'}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {callType === 'video' ? 'Video calling…' : 'Calling…'}
          </Typography>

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
              animation: 'ring 1.4s ease-in-out infinite',
              '@keyframes ring': {
                '0%, 100%': { transform: 'scale(1)' },
                '50%': { transform: 'scale(1.08)' },
              },
            }}
          >
            <Iconify
              icon={callType === 'video' ? 'material-symbols:video-call' : 'material-symbols:call'}
              width={40}
              sx={{ color: callType === 'video' ? 'primary.main' : 'success.main' }}
            />
          </Box>

          <Stack alignItems="center" spacing={1} sx={{ mt: 4 }}>
            <CancelButton onClick={handleCancel} aria-label="Cancel call">
              <Iconify icon="ph:phone-disconnect-thin" width={28} />
            </CancelButton>

            <Typography variant="caption" color="text.secondary">
              Cancel
            </Typography>
          </Stack>
        </Stack>
      </DialogContent>
    </CallDialog>
  );
}
