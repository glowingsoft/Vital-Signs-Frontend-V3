import PropTypes from 'prop-types';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';

import { Label } from 'src/components/label';
import SupervisorAvatar from './supervisor-avatar';
import { useGetSupervisorByIdQuery } from 'src/store/Reducer/supervisor-api';
import { fDateTime } from 'src/utils/format-time';

// ----------------------------------------------------------------------

const STATUS_COLORS = {
  active: 'success',
  inactive: 'error',
  blocked: 'error',
};

function InfoItem({ label, children, loading }) {
  return (
    <Stack spacing={0.5}>
      <Typography variant="caption" sx={{ color: 'text.disabled' }}>
        {label}
      </Typography>
      {loading ? (
        <Skeleton variant="text" width="70%" height={22} />
      ) : (
        <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
          {children || 'N/A'}
        </Typography>
      )}
    </Stack>
  );
}

InfoItem.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node,
  loading: PropTypes.bool,
};

function SectionTitle({ children }) {
  return (
    <Typography variant="subtitle2" sx={{ mt: 3, mb: 1.5 }}>
      {children}
    </Typography>
  );
}

SectionTitle.propTypes = { children: PropTypes.node };

// ----------------------------------------------------------------------

export default function SupervisorDetailModal({ id, open, onClose }) {
  const { data, isLoading, isFetching } = useGetSupervisorByIdQuery(
    { id },
    { skip: !open || !id, refetchOnMountOrArgChange: true }
  );

  const loading = isLoading || isFetching;
  const user = data?.user;
  const doctors = data?.doctors || [];

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 1 }}>Supervisor Details</DialogTitle>

      <DialogContent dividers>
        {/* Header: avatar, name, email, status */}
        <Stack direction="row" spacing={2} alignItems="center">
          {loading ? (
            <Skeleton variant="circular" width={64} height={64} />
          ) : (
            <SupervisorAvatar name={user?.name} src={user?.image} sx={{ width: 64, height: 64, fontSize: 28 }} />
          )}

          <Stack spacing={0.5} sx={{ flex: 1 }}>
            {loading ? (
              <>
                <Skeleton variant="text" width={160} height={26} />
                <Skeleton variant="text" width={200} height={20} />
              </>
            ) : (
              <>
                <Typography variant="h6">{user?.name || 'N/A'}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {user?.email}
                </Typography>
              </>
            )}
          </Stack>

          {loading ? (
            <Skeleton variant="rounded" width={60} height={24} />
          ) : (
            <Label variant="soft" color={STATUS_COLORS[data?.status] || 'default'}>
              {data?.status || 'N/A'}
            </Label>
          )}
        </Stack>

        <SectionTitle>Personal Information</SectionTitle>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <InfoItem label="Phone" loading={loading}>
              {user?.phone}
            </InfoItem>
          </Grid>
          <Grid item xs={6}>
            <InfoItem label="Gender" loading={loading}>
              <Box component="span" sx={{ textTransform: 'capitalize' }}>
                {user?.gender}
              </Box>
            </InfoItem>
          </Grid>
          <Grid item xs={6}>
            <InfoItem label="Country" loading={loading}>
              {user?.country}
            </InfoItem>
          </Grid>
          <Grid item xs={6}>
            <InfoItem label="Timezone" loading={loading}>
              {user?.timezone}
            </InfoItem>
          </Grid>
          <Grid item xs={6}>
            <InfoItem label="Role" loading={loading}>
              {user?.role}
            </InfoItem>
          </Grid>
        </Grid>

        <Divider sx={{ borderStyle: 'dashed', mt: 3 }} />

        <SectionTitle>License &amp; Region</SectionTitle>
        <Grid container spacing={2}>
          <Grid item xs={4}>
            <InfoItem label="Region" loading={loading}>
              {data?.region}
            </InfoItem>
          </Grid>
          <Grid item xs={4}>
            <InfoItem label="License No." loading={loading}>
              {data?.license_number}
            </InfoItem>
          </Grid>
          <Grid item xs={4}>
            <InfoItem label="License State" loading={loading}>
              {data?.license_state}
            </InfoItem>
          </Grid>
          <Grid item xs={6}>
            <InfoItem label="Created" loading={loading}>
              {data?.createdAt && fDateTime(data.createdAt)}
            </InfoItem>
          </Grid>
          <Grid item xs={6}>
            <InfoItem label="Updated" loading={loading}>
              {data?.updatedAt && fDateTime(data.updatedAt)}
            </InfoItem>
          </Grid>
        </Grid>

        <Divider sx={{ borderStyle: 'dashed', mt: 3 }} />

        <SectionTitle>{`Doctors (${loading ? '...' : data?.doctors_count ?? doctors.length})`}</SectionTitle>
        {loading &&
          Array.from({ length: 2 }).map((_, index) => (
            // eslint-disable-next-line react/no-array-index-key
            <Stack key={index} direction="row" spacing={2} alignItems="center" sx={{ mb: 1.5 }}>
              <Skeleton variant="circular" width={40} height={40} />
              <Stack>
                <Skeleton variant="text" width={120} height={20} />
                <Skeleton variant="text" width={160} height={16} />
              </Stack>
            </Stack>
          ))}

        {!loading && doctors.length === 0 && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            No doctors assigned.
          </Typography>
        )}

        {!loading &&
          doctors.map((doctor) => (
            <Stack key={doctor._id} direction="row" spacing={2} alignItems="center" sx={{ mb: 1.5 }}>
              <SupervisorAvatar name={doctor.name} src={doctor.image} />
              <Stack sx={{ flex: 1 }}>
                <Typography variant="body2">{doctor.name || 'N/A'}</Typography>
                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                  {doctor.email || 'N/A'}
                </Typography>
              </Stack>
              {doctor.specialties?.map((specialty) => (
                <Label key={specialty._id || specialty.title} color="primary">
                  {specialty.title}
                </Label>
              ))}
            </Stack>
          ))}
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

SupervisorDetailModal.propTypes = {
  id: PropTypes.string,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
