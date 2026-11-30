import { useState } from 'react';
import { Box, Button, Card, Divider, Grid, IconButton, Stack, Typography } from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { Image } from 'src/components/image';
import { Label } from 'src/components/label';
import { fDate } from 'src/utils/format-time';
import { LoadingScreen } from 'src/components/loading-screen';
import { toast } from 'src/components/snackbar';
const PatientBasicProfile = ({ user }) => {
  const [showPrescription, setShowPrescription] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(false);

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard?.writeText(String(text));
    toast.success('Copied to clipboard');
  };

  const renderImage = (
    <Image
      src={user?.image}
      alt={user?.name}
      ratio="6/4"
      onError={(e) => {
        e.target.src = 'https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg';
      }}
      sx={{
        borderRadius: 2,
        boxShadow: 2,
        width: '100%',
        mt: { md: 0, xs: 3 },
      }}
    />
  );

  const renderStatusBadge = ({ status }) => {
    const color = status === 'active' ? 'success' : 'error';

    return (
      <Label
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1,
          px: 1.5,
          py: 0.5,
          fontSize: 12,
          fontWeight: 600,
          textTransform: 'capitalize',
          padding: '15px',
        }}
        color={color}
      >
        <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'white' }} />
        {status}
      </Label>
    );
  };

  return (
    <>
      <Card
        elevation={4}
        sx={{
          p: 3,
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            right: { xs: 16, md: 24 },
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          {renderStatusBadge({ status: user?.status })}

          <Button
            size="small"
            variant="contained"
            onClick={() => {
              setShowPrescription((prev) => !prev);
              setIframeLoading(true);
            }}
          >
            Send Us Prescription
          </Button>
        </Box>

        <Grid container spacing={4}>
          <Grid item xs={12} md={5}>
            {renderImage}
          </Grid>

          <Grid item xs={12} md={7}>
            <Stack onClick={() => handleCopy(user?.name)} sx={{ cursor: 'pointer' }} direction="row" alignItems="center" spacing={1}>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {user?.name}
              </Typography>
              <IconButton size="small">
                <Iconify icon="mdi:content-copy" width={18} />
              </IconButton>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: 1 }}>
              <ProfileDetailItem icon="tabler:mail" value={user?.email} copyValue={user?.email} onCopy={handleCopy} />
              <ProfileDetailItem icon="solar:phone-bold" value={user?.phone || 'Not Added'} copyValue={user?.phone} onCopy={handleCopy} />
              <ProfileDetailItem icon="mdi:location" value={user?.country || 'Not Added'} />
              <ProfileDetailItem icon="bi:gender-male" value={user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : 'Not Added'} />
              <ProfileDetailItem icon="uim:calender" value={fDate(user?.createdOn) || 'Not Added'} />
            </Box>
          </Grid>
        </Grid>
      </Card>

      {showPrescription && (
        <Card
          elevation={4}
          sx={{
            mt: 3,
            borderRadius: 3,
            position: 'relative',
            overflow: 'hidden',
            width: '100%',
          }}
        >
          <IconButton
            onClick={() => setShowPrescription(false)}
            sx={{
              position: 'absolute',
              top: 10,
              right: 12,
              zIndex: 1,
              bgcolor: 'background.paper',
            }}
          >
            <Iconify icon="mingcute:close-line" />
          </IconButton>

          {iframeLoading && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                zIndex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.paper',
              }}
            >
              <LoadingScreen />
            </Box>
          )}

          <Box
            component="iframe"
            src="https://ayva.bravadohealth.com/#!/login"
            onLoad={() => setIframeLoading(false)}
            sx={{
              width: '100%',
              height: 650,
              border: 0,
              display: 'block',
            }}
          />
        </Card>
      )}
    </>
  );
};

export default PatientBasicProfile;

const ProfileDetailItem = ({ icon, value, copyValue, onCopy }) => (
  <Stack onClick={() => copyValue && onCopy?.(copyValue)} sx={{ cursor: copyValue ? 'pointer' : 'default' }} direction="row" alignItems="center" spacing={1.5}>
    <Iconify icon={icon} width={22} color="primary.main" />
    <Typography variant="subtitle2" sx={{ wordWrap: 'break-word' }}>
      {value}
    </Typography>
    {copyValue ? (
      <IconButton size="small">
        <Iconify icon="mdi:content-copy" width={16} />
      </IconButton>
    ) : null}
  </Stack>
);
