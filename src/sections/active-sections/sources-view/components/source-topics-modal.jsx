import PropTypes from 'prop-types';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';

import { formatSourceToken } from '../source-options';

// ----------------------------------------------------------------------

export default function SourceTopicsModal({ open, onClose, topics = [], loading = false }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Topics</DialogTitle>

      <DialogContent dividers>
        {loading &&
          Array.from({ length: 6 }).map((_, index) => (
            // eslint-disable-next-line react/no-array-index-key
            <Skeleton key={index} variant="text" height={36} />
          ))}

        {!loading && topics.length === 0 && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            No topics found.
          </Typography>
        )}

        {!loading &&
          topics.map((topic) => (
            <Stack
              key={topic.value}
              spacing={0.25}
              sx={{ py: 1.25, borderBottom: (theme) => `1px dashed ${theme.palette.divider}` }}
            >
              <Typography variant="subtitle2">{topic.label}</Typography>
              <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                {formatSourceToken(topic.value)}
              </Typography>
            </Stack>
          ))}
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

SourceTopicsModal.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  topics: PropTypes.array,
  loading: PropTypes.bool,
};
