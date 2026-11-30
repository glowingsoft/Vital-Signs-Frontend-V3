import PropTypes from 'prop-types';

import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Grid,
  Link,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';

import { Label } from 'src/components/label';
import { useGetSourceByIdQuery } from 'src/store/Reducer/source-api';
import { fDate, fDateTime } from 'src/utils/format-time';

import { SOURCE_STATUS_COLORS, formatSourceList, formatSourceToken } from '../source-options';

// ----------------------------------------------------------------------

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

function yesNo(value) {
  if (value === true) return 'Yes';
  if (value === false) return 'No';
  return 'N/A';
}

// ----------------------------------------------------------------------

export default function SourceDetailModal({ sourceId, open, onClose }) {
  const { data: source, isLoading, isFetching, isError } = useGetSourceByIdQuery(sourceId, {
    skip: !open || !sourceId,
    refetchOnMountOrArgChange: true,
  });

  const loading = (isLoading || isFetching) && !source;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ pb: 1 }}>Source Details</DialogTitle>

      <DialogContent dividers>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
          <Stack spacing={0.5} sx={{ flex: 1 }}>
            {loading ? (
              <>
                <Skeleton variant="text" width="75%" height={28} />
                <Skeleton variant="text" width="40%" height={20} />
              </>
            ) : (
              <>
                <Typography variant="subtitle1">{source?.title || 'N/A'}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {source?.id || sourceId || 'N/A'}
                </Typography>
              </>
            )}
          </Stack>

          {loading ? (
            <Skeleton variant="rounded" width={64} height={24} />
          ) : (
            <Label variant="soft" color={SOURCE_STATUS_COLORS[source?.status] || 'default'}>
              {formatSourceToken(source?.status)}
            </Label>
          )}
        </Stack>

        {isError && !source && (
          <Typography variant="body2" sx={{ color: 'error.main', mt: 2 }}>
            Unable to load this source.
          </Typography>
        )}

        {(loading || source) && (
        <>
        <SectionTitle>Publication</SectionTitle>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Organisation" loading={loading}>{source?.organisation}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Authors" loading={loading}>{source?.authors}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={4}>
            <InfoItem label="Country" loading={loading}>{source?.country}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={4}>
            <InfoItem label="Language" loading={loading}>{source?.language}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={4}>
            <InfoItem label="Year" loading={loading}>{source?.year}</InfoItem>
          </Grid>
          <Grid item xs={12}>
            <InfoItem label="Publication" loading={loading}>{source?.publication}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="DOI" loading={loading}>{source?.doi}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Link" loading={loading}>
              {source?.link ? (
                <Link href={source.link} target="_blank" rel="noopener noreferrer">
                  {source.link}
                </Link>
              ) : (
                'N/A'
              )}
            </InfoItem>
          </Grid>
        </Grid>

        <SectionTitle>Classification</SectionTitle>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Topics" loading={loading}>{formatSourceList(source?.topics)}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Motors" loading={loading}>{formatSourceList(source?.motors)}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Evidence level" loading={loading}>{formatSourceToken(source?.evidence_level)}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Patient label" loading={loading}>{source?.patient_label}</InfoItem>
          </Grid>
        </Grid>

        <SectionTitle>Approval</SectionTitle>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <InfoItem label="Client decision" loading={loading}>{formatSourceToken(source?.client_decision)}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={4}>
            <InfoItem label="Needs confirmation" loading={loading}>{yesNo(source?.needs_client_confirmation)}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={4}>
            <InfoItem label="Link status" loading={loading}>{formatSourceToken(source?.link_status)}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Approved by" loading={loading}>{source?.approved_by}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Approved at" loading={loading}>
              {source?.approved_at ? fDateTime(source.approved_at) : 'N/A'}
            </InfoItem>
          </Grid>
          <Grid item xs={12}>
            <InfoItem label="Approval note" loading={loading}>{source?.approval_note}</InfoItem>
          </Grid>
          <Grid item xs={12}>
            <InfoItem label="Current note" loading={loading}>{source?.current_note}</InfoItem>
          </Grid>
          <Grid item xs={12}>
            <InfoItem label="Notes" loading={loading}>{source?.notes}</InfoItem>
          </Grid>
        </Grid>

        <SectionTitle>Record</SectionTitle>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Link checked" loading={loading}>
              {source?.link_checked_at ? fDate(source.link_checked_at) : 'N/A'}
            </InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Created by" loading={loading}>{source?.created_by}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Updated by" loading={loading}>{source?.updated_by}</InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Created" loading={loading}>
              {source?.created_at ? fDateTime(source.created_at) : 'N/A'}
            </InfoItem>
          </Grid>
          <Grid item xs={12} sm={6}>
            <InfoItem label="Updated" loading={loading}>
              {source?.updated_at ? fDateTime(source.updated_at) : 'N/A'}
            </InfoItem>
          </Grid>
        </Grid>
        </>
        )}
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

SourceDetailModal.propTypes = {
  sourceId: PropTypes.string,
  open: PropTypes.bool,
  onClose: PropTypes.func,
};
