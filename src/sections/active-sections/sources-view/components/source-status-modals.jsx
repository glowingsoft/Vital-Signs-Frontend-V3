import PropTypes from 'prop-types';
import dayjs from 'dayjs';
import { z as zod } from 'zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { LoadingButton } from '@mui/lab';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Skeleton, Typography } from '@mui/material';

import { Field, Form } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';
import {
  isSourceRequestFailure,
  useApproveSourceMutation,
  useDeactivateSourceMutation,
  useGetSourceByIdQuery,
  useUpdateSourceMutation,
} from 'src/store/Reducer/source-api';

// ----------------------------------------------------------------------

const ApproveSchema = zod.object({
  approved_by: zod
    .string()
    .trim()
    .min(2, 'Approved by must be at least 2 characters')
    .max(120, 'Approved by must be at most 120 characters'),
  approval_note: zod
    .string()
    .trim()
    .min(3, 'Approval note must be at least 3 characters')
    .max(500, 'Approval note must be at most 500 characters'),
  approved_at: zod
    .string()
    .min(1, 'Approval date is required')
    .refine((value) => dayjs(value).isValid(), 'Enter a valid date'),
});

const DeactivateSchema = zod.object({
  reason: zod
    .string()
    .trim()
    .min(3, 'Reason must be at least 3 characters')
    .max(500, 'Reason must be at most 500 characters'),
});

const approveDefaults = () => ({
  approved_by: '',
  approval_note: '',
  approved_at: dayjs().format('YYYY-MM-DD'),
});

// ----------------------------------------------------------------------

export function SourceApproveModal({ sourceId, open, onClose }) {
  const [approveSource, { isLoading }] = useApproveSourceMutation();

  const methods = useForm({
    resolver: zodResolver(ApproveSchema),
    defaultValues: approveDefaults(),
    mode: 'onTouched',
  });

  const { reset, handleSubmit, formState: { isSubmitting } } = methods;

  useEffect(() => {
    if (open) reset(approveDefaults());
  }, [open, reset]);

  const handleClose = () => {
    onClose();
    reset(approveDefaults());
  };

  const onSubmit = handleSubmit(async (values) => {
    const response = await approveSource({
      id: sourceId,
      data: {
        approved_by: values.approved_by,
        approval_note: values.approval_note,
        approved_at: dayjs(values.approved_at).format('YYYY-MM-DD'),
      },
    });

    if (isSourceRequestFailure(response?.data, response?.error)) {
      if (!response?.error) {
        toast.error(response?.data?.message || 'Unable to approve this source.');
      }
      return;
    }

    toast.success(response?.data?.message || 'Source approved successfully');
    handleClose();
  });

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 0 }}>Approve Source</DialogTitle>

      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 3 }}>
          <Field.Text name="approved_by" label="Approved By" placeholder="Jose (Vital Signs LLC)" />
          <Field.DatePicker name="approved_at" label="Approved At" />
          <Field.Text name="approval_note" label="Approval Note" multiline minRows={3} />
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={handleClose}>
            Cancel
          </Button>
          <LoadingButton type="submit" variant="contained" color="success" loading={isSubmitting || isLoading}>
            Approve
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

SourceApproveModal.propTypes = {
  sourceId: PropTypes.string,
  open: PropTypes.bool,
  onClose: PropTypes.func,
};

// ----------------------------------------------------------------------

export function SourceDeactivateModal({ sourceId, open, onClose }) {
  const [deactivateSource, { isLoading }] = useDeactivateSourceMutation();

  const methods = useForm({
    resolver: zodResolver(DeactivateSchema),
    defaultValues: { reason: '' },
    mode: 'onTouched',
  });

  const { reset, handleSubmit, formState: { isSubmitting } } = methods;

  useEffect(() => {
    if (open) reset({ reason: '' });
  }, [open, reset]);

  const handleClose = () => {
    onClose();
    reset({ reason: '' });
  };

  const onSubmit = handleSubmit(async (values) => {
    const response = await deactivateSource({
      id: sourceId,
      data: { reason: values.reason },
    });

    if (isSourceRequestFailure(response?.data, response?.error)) {
      if (!response?.error) {
        toast.error(response?.data?.message || 'Unable to deactivate this source.');
      }
      return;
    }

    toast.success(response?.data?.message || 'Source deactivated successfully');
    handleClose();
  });

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 0 }}>Deactivate Source</DialogTitle>

      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent sx={{ pt: 3 }}>
          <Field.Text
            name="reason"
            label="Reason"
            placeholder="Replaced by a newer guideline"
            multiline
            minRows={3}
          />
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={handleClose}>
            Cancel
          </Button>
          <LoadingButton type="submit" variant="contained" color="error" loading={isSubmitting || isLoading}>
            Deactivate
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

SourceDeactivateModal.propTypes = {
  sourceId: PropTypes.string,
  open: PropTypes.bool,
  onClose: PropTypes.func,
};

// ----------------------------------------------------------------------

const ActiveEditSchema = zod.object({
  link: zod
    .string()
    .trim()
    .min(1, 'Link is required')
    .max(500, 'Link must be at most 500 characters')
    .refine((value) => /^https?:\/\/\S+$/i.test(value), 'Enter a valid URL starting with http:// or https://'),
  reason: zod
    .string()
    .trim()
    .min(3, 'Reason must be at least 3 characters')
    .max(500, 'Reason must be at most 500 characters'),
  approved_by: ApproveSchema.shape.approved_by,
  approval_note: ApproveSchema.shape.approval_note,
  approved_at: ApproveSchema.shape.approved_at,
});

const activeEditDefaults = (source) => ({
  link: source?.link || '',
  reason: '',
  approved_by: source?.approved_by || '',
  approval_note: '',
  approved_at: source?.approved_at ? dayjs(source.approved_at).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
});

export function SourceActiveEditModal({ sourceId, open, onClose }) {
  const [updateSource, { isLoading }] = useUpdateSourceMutation();
  const { data: source, isLoading: isSourceLoading, isFetching: isSourceFetching } = useGetSourceByIdQuery(sourceId, {
    skip: !open || !sourceId,
    refetchOnMountOrArgChange: true,
  });

  const loading = (isSourceLoading || isSourceFetching) && !source;

  const methods = useForm({
    resolver: zodResolver(ActiveEditSchema),
    defaultValues: activeEditDefaults(),
    mode: 'onTouched',
  });

  const { reset, handleSubmit, formState: { isSubmitting } } = methods;

  useEffect(() => {
    if (!open) return;
    if (source || !sourceId) reset(activeEditDefaults(source));
  }, [open, source, sourceId, reset]);

  const handleClose = () => {
    onClose();
    reset(activeEditDefaults());
  };

  const onSubmit = handleSubmit(async (values) => {
    const response = await updateSource({
      id: sourceId,
      data: {
        link: values.link,
        reason: values.reason,
        approval: {
          approved_by: values.approved_by,
          approval_note: values.approval_note,
          approved_at: dayjs(values.approved_at).format('YYYY-MM-DD'),
        },
      },
    });

    if (isSourceRequestFailure(response?.data, response?.error)) {
      if (!response?.error) {
        toast.error(response?.data?.message || 'Unable to update this source.');
      }
      return;
    }

    toast.success(response?.data?.message || 'Source updated successfully');
    handleClose();
  });

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 0 }}>Edit Active Source</DialogTitle>

      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 3 }}>
          {loading ? (
            <Box sx={{ display: 'grid', gap: 2 }}>
              <Skeleton variant="rounded" height={56} />
              <Skeleton variant="rounded" height={88} />
              <Skeleton variant="rounded" height={56} />
              <Skeleton variant="rounded" height={56} />
              <Skeleton variant="rounded" height={88} />
            </Box>
          ) : (
            <>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {source?.title || sourceId}
              </Typography>
              <Field.Text name="link" label="Link" placeholder="https://" />
              <Field.Text name="reason" label="Reason" multiline minRows={2} />
              <Field.Text name="approved_by" label="Approved By" placeholder="Jose (Vital Signs LLC)" />
              <Field.DatePicker name="approved_at" label="Approved At" />
              <Field.Text name="approval_note" label="Approval Note" multiline minRows={3} />
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={handleClose}>
            Cancel
          </Button>
          <LoadingButton type="submit" variant="contained" disabled={loading} loading={isSubmitting || isLoading}>
            Save Changes
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

SourceActiveEditModal.propTypes = {
  sourceId: PropTypes.string,
  open: PropTypes.bool,
  onClose: PropTypes.func,
};
