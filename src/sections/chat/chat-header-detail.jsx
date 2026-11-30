import { useCallback } from 'react';

import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';

import { fToNow } from 'src/utils/format-time';
import { useLocation } from 'react-router';
import { ChatHeaderSkeleton } from './chat-skeleton';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';

import { Iconify } from 'src/components/iconify';
import { useCall } from 'src/hooks/useCall';

// ----------------------------------------------------------------------

export function ChatHeaderDetail({ collapseNav, participants, loading, selectedConversationId }) {
  const { state } = useLocation();

  const { startCall } = useCall();

  let singleParticipant = participants?.find((item) => item?.otherUser?._id === selectedConversationId);

  const newUserId = state?.user?._id;

  let updatedParticipant = singleParticipant;

  if (newUserId) {
    if (singleParticipant?.otherUser?._id !== newUserId) {
      updatedParticipant = {
        otherUser: {
          ...state.user,
        },
      };
    }
  }

  singleParticipant = updatedParticipant;

  const handleStartCall = useCallback(
    (mode = 'audio') => {
      if (!selectedConversationId || !singleParticipant?.otherUser?._id) return;
      startCall(
        {
          _id: singleParticipant.otherUser._id,
          name: singleParticipant.otherUser.name,
          avatarUrl: singleParticipant.otherUser.image || singleParticipant.otherUser.avatarUrl,
        },
        mode
      );
    },
    [selectedConversationId, singleParticipant, startCall]
  );
  const renderSingle = (
    <>
      <Stack direction="row" alignItems="center" spacing={2}>
        <Badge variant={singleParticipant?.otherUser?.isOnline ? 'dot' : 'invisible'} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
          <Avatar src={singleParticipant?.otherUser?.image} alt={singleParticipant?.otherUser?.name} />
        </Badge>

        <ListItemText
          primary={singleParticipant?.otherUser?.name}
          secondary={singleParticipant?.otherUser?.isOnline ? fToNow(singleParticipant?.lastActivity) : singleParticipant?.status}
          secondaryTypographyProps={{
            component: 'span',
            ...(singleParticipant?.otherUser?.isOnline !== false && { textTransform: 'capitalize' }),
          }}
        />
      </Stack>
      <Stack direction="row" flexGrow={1} justifyContent="flex-end">
        <Tooltip title="Start audio call" arrow placement="top">
          <IconButton onClick={() => handleStartCall?.('audio')}>
            <Iconify icon="solar:phone-bold" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Start video call" arrow placement="top">
          <IconButton onClick={() => handleStartCall?.('video')}>
            <Iconify icon="solar:videocamera-record-bold" />
          </IconButton>
        </Tooltip>
      </Stack>
      {/* <Stack direction="row" spacing={1}>
        <Tooltip title="Audio Call">
          <span>
            <IconButton color="primary" onClick={handleAudioCall} disabled={isInCall}>
              <Iconify icon="material-symbols:call" width={24} />
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title="Video Call">
          <span>
            <IconButton color="primary" onClick={handleVideoCall} disabled={isInCall}>
              <Iconify icon="material-symbols:video-call" width={24} />
            </IconButton>
          </span>
        </Tooltip>
      </Stack> */}
    </>
  );

  if (loading) {
    return <ChatHeaderSkeleton />;
  }

  return <>{renderSingle}</>;
}
