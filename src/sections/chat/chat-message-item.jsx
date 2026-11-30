import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { fToNow } from 'src/utils/format-time';

import { Iconify } from 'src/components/iconify';

import { useMockedUser } from 'src/auth/hooks';

import { useMessage } from './hooks/use-message';
import { Button } from '@mui/material';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

export function ChatMessageItem({ message, participants, onOpenLightbox }) {

  const { user } = useMockedUser();

  const { me, senderDetails, hasImage } = useMessage({
    message,
    participants,
    currentUserId: `${user?._id}`,
  });

  const { firstName, avatarUrl } = senderDetails;

  const { content: body, createdAt, voice } = message;

  const renderInfo = (
    <Typography
      noWrap
      variant="caption"
      sx={{ mb: 1, color: 'text.disabled', ...(!me && { mr: 'auto' }) }}
    >
      {!me && `${firstName}, `}

      {fToNow(createdAt)}
    </Typography>
  );

  const renderBody = (
    <Stack
      sx={{
        p: 1.5,
        minWidth: 48,
        maxWidth: 320,
        borderRadius: 1,
        typography: 'body2',
        wordBreak: 'break-word',
        bgcolor: 'background.neutral',
        ...(me && { color: 'grey.800', bgcolor: 'primary.lighter' }),
        ...(hasImage && { p: 0, bgcolor: 'transparent' }),
      }}
    >
      {hasImage ? (
        <Box
          component="img"
          alt="attachment"
          src={body}
          onClick={() => onOpenLightbox(body)}
          sx={{
            width: 400,
            height: 'auto',
            borderRadius: 1.5,
            cursor: 'pointer',
            objectFit: 'cover',
            aspectRatio: '16/11',
            '&:hover': { opacity: 0.9 },
          }}
        />
      ) : (
        <>
          {body}

          {voice && (
            <VoiceMessageCard voice={voice} body={body} />
          )}
        </>
      )}
    </Stack>
  );

  const renderActions = (
    <Stack
      direction="row"
      className="message-actions"
      sx={{
        pt: 0.5,
        left: 0,
        opacity: 0,
        top: '100%',
        position: 'absolute',
        transition: (theme) =>
          theme.transitions.create(['opacity'], { duration: theme.transitions.duration.shorter }),
        ...(me && { right: 0, left: 'unset' }),
      }}
    >
      <IconButton size="small">
        <Iconify icon="solar:reply-bold" width={16} />
      </IconButton>

      <IconButton size="small">
        <Iconify icon="eva:smiling-face-fill" width={16} />
      </IconButton>

      <IconButton size="small">
        <Iconify icon="solar:trash-bin-trash-bold" width={16} />
      </IconButton>
    </Stack>
  );

  return (
    <Stack direction="row" justifyContent={me ? 'flex-end' : 'unset'} sx={{ mb: 5 }}>
      {!me && <Avatar alt={firstName} src={avatarUrl} sx={{ width: 32, height: 32, mr: 2 }} />}

      <Stack alignItems={me ? 'flex-end' : 'flex-start'}>
        {renderInfo}

        <Stack
          direction="row"
          alignItems="center"
          sx={{ position: 'relative', '&:hover': { '& .message-actions': { opacity: 1 } } }}
        >
          {renderBody}
          {/* {renderActions} */}
        </Stack>
      </Stack>
    </Stack>
  );
}


export default function VoiceMessageCard({ voice }) {

  const router = useRouter();

  return (
    <Stack
      sx={{
        mt: 1,
        p: 2,
        borderRadius: 3,
        bgcolor: 'background.paper',
        boxShadow: 1,
        maxWidth: { md: 320, xs: 150 },
      }}
    >
      {/* Text Preview */}
      {voice?.transcription && (
        <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary' }}>
          {voice?.transcription?.length > 100 ? `${voice?.transcription?.slice(0, 100)}...` : voice?.transcription}
        </Typography>
      )}

      {/* Voice Waveform */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.4,
          mb: 2,
          opacity: 0.8,
        }}
      >
        {Array.from({ length: 50 }).map((_, i) => (
          <Box
            key={i}
            sx={{
              width: 3,
              height: `${Math.random() * 20 + 6}px`,
              bgcolor: i < 25 ? 'primary.main' : 'grey.300',
              borderRadius: 2,
            }}
          />
        ))}
      </Box>

      {/* CTA Button */}
      <Button
        variant="contained"
        fullWidth
        onClick={() => router.push(paths.dashboard.transcription.detail(voice?._id))}
        sx={{
          borderRadius: 10,
          textTransform: 'none',
          bgcolor: 'primary.main',
        }}
      >
        Tap To View
      </Button>
    </Stack>
  );
}
