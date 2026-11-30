import Box from '@mui/material/Box';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';

import { fToNow } from 'src/utils/format-time';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { useReadNotificationMutation } from 'src/store/Reducer/notification';

// ----------------------------------------------------------------------

export function NotificationItem({ notification, setNotifications, onClose }) {

  const [readNotification] = useReadNotificationMutation();

  const router = useRouter();

  const handleMarkAsRead = async () => {

    const res = await readNotification({ id: notification._id });

    setNotifications((prev) => prev.map((item) => (item._id === res?.data?.data._id ? { ...item, isRead: true } : item)));

  }

  const handleNavigateToNotification = () => {

    notification?.object?.appointmentId ?
      router.push(paths.dashboard.appointments.detail(notification?.object?.appointmentId)) :
      router.push(`${paths.dashboard.chat}?id=${notification?.object?.objectId}`)

    onClose();
  }

  const renderText = (
    <ListItemText
      disableTypography
      primary={notification?.title}
      secondary={
        <Stack
          direction="row"
          alignItems="center"
          sx={{ typography: 'caption', color: 'text.disabled' }}
          divider={
            <Box
              sx={{
                width: 2,
                height: 2,
                bgcolor: 'currentColor',
                mx: 0.5,
                borderRadius: '50%',
              }}
            />
          }
        >
          {fToNow(notification.createdAt)}
          {notification.type?.charAt(0)?.toUpperCase() + notification.type?.slice(1).replace('_', ' ')}
        </Stack>
      }
    />
  );

  const renderUnReadBadge = !notification.isRead && (
    <Box
      sx={{
        top: 26,
        width: 8,
        height: 8,
        right: 20,
        borderRadius: '50%',
        bgcolor: 'info.main',
        position: 'absolute',
      }}
      onClick={handleMarkAsRead}
    />
  );

  return (
    <ListItemButton
      disableRipple
      onClick={handleNavigateToNotification}
      sx={{
        p: 2.5,
        alignItems: 'flex-start',
        borderBottom: (theme) => `dashed 1px ${theme.vars.palette.divider}`,
      }}
    >
      {renderUnReadBadge}


      <Stack sx={{ flexGrow: 1 }}>
        {renderText}
      </Stack>
    </ListItemButton >
  );
}

// ----------------------------------------------------------------------

function reader(data) {
  return (
    <Box
      dangerouslySetInnerHTML={{ __html: data }}
      sx={{
        mb: 0.5,
        '& p': { typography: 'body2', m: 0 },
        '& a': { color: 'inherit', textDecoration: 'none' },
        '& strong': { typography: 'subtitle2' },
      }}
    />
  );
}
