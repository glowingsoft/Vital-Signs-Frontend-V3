import { zodResolver } from '@hookform/resolvers/zod';
import PropTypes from 'prop-types';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z as zod } from 'zod';

import { LoadingButton } from '@mui/lab';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Skeleton,
} from '@mui/material';

import { Field, Form } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';
import {
  isSourceRequestFailure,
  useCreateSourceMutation,
  useGetSourceByIdQuery,
  useGetSourceTopicsQuery,
  useUpdateSourceMutation,
} from 'src/store/Reducer/source-api';

import { SOURCE_EVIDENCE_OPTIONS, SOURCE_MOTOR_OPTIONS } from '../source-options';

const SOURCE_COUNTRY = 'US';
const SOURCE_LANGUAGE = 'en';

// ----------------------------------------------------------------------

const YEAR_LIMIT = new Date().getFullYear() + 1;

const EMPTY_VALUES = {
  id: '',
  organisation: '',
  authors: '',
  title: '',
  year: '',
  publication: '',
  doi: '',
  link: '',
  topics: [],
  motors: [],
  patient_label: '',
  evidence_level: '',
  notes: '',
  reason: '',
};

const requiredText = (label, { min = 2, max = 300 } = {}) =>
  zod
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

const oneOf = (label, options) =>
  zod
    .string()
    .min(1, `${label} is required`)
    .refine((value) => options.some((option) => option.value === value), `Select a valid ${label.toLowerCase()}`);

const SourceSchema = zod.object({
  id: zod
    .string()
    .trim()
    .min(3, 'ID must be at least 3 characters')
    .max(80, 'ID must be at most 80 characters')
    .regex(/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/, 'Use letters, numbers, and hyphens, e.g. US-AHA-HF-2022')
    .transform((value) => value.toUpperCase()),

  organisation: requiredText('Organisation', { max: 300 }),
  authors: requiredText('Authors', { max: 400 }),
  title: requiredText('Title', { min: 3, max: 400 }),

  year: zod.preprocess(
    (value) => (value === '' || value === null || value === undefined ? undefined : Number(value)),
    zod
      .number({ required_error: 'Year is required', invalid_type_error: 'Enter a valid year' })
      .int('Year must be a whole number')
      .min(1900, 'Year must be 1900 or later')
      .max(YEAR_LIMIT, `Year cannot be after ${YEAR_LIMIT}`)
  ),

  publication: requiredText('Publication', { max: 400 }),

  doi: zod
    .string()
    .trim()
    .max(200, 'DOI must be at most 200 characters')
    .refine(
      (value) => value === '' || /^10\.\d{4,9}\/\S+$/i.test(value),
      'Enter a valid DOI, e.g. 10.1161/CIR.0000000000001063'
    ),

  link: zod
    .string()
    .trim()
    .min(1, 'Link is required')
    .max(500, 'Link must be at most 500 characters')
    .refine((value) => /^https?:\/\/\S+$/i.test(value), 'Enter a valid URL starting with http:// or https://'),

  topics: zod.array(zod.string().min(1)).min(1, 'Select at least one topic'),

  motors: zod
    .array(zod.enum(['vitals', 'triage', 'visual'], { errorMap: () => ({ message: 'Select a valid motor' }) }))
    .min(1, 'Select at least one motor'),

  patient_label: requiredText('Patient label', { min: 3, max: 400 }),
  evidence_level: oneOf('Evidence level', SOURCE_EVIDENCE_OPTIONS),

  notes: zod.string().trim().max(1000, 'Notes must be at most 1000 characters'),

  reason: requiredText('Reason', { min: 3, max: 500 }),
});

const EditSourceSchema = SourceSchema.omit({ reason: true });

// ----------------------------------------------------------------------

function toFormValues(source, sourceId) {
  return {
    ...EMPTY_VALUES,
    id: source?.id || sourceId || '',
    organisation: source?.organisation || '',
    authors: source?.authors || '',
    title: source?.title || '',
    year: source?.year ?? '',
    publication: source?.publication || '',
    doi: source?.doi || '',
    link: source?.link || '',
    topics: Array.isArray(source?.topics) ? source.topics : [],
    motors: (Array.isArray(source?.motors) ? source.motors : []).filter((motor) =>
      SOURCE_MOTOR_OPTIONS.some((option) => option.value === motor)
    ),
    patient_label: source?.patient_label || '',
    evidence_level: source?.evidence_level || '',
    notes: source?.notes || '',
  };
}

export default function SourceFormModal({ open, onClose, sourceId, topics = [], topicsLoading = false }) {
  const isEdit = Boolean(sourceId);

  const [createSource, { isLoading: isCreating }] = useCreateSourceMutation();
  const [updateSource, { isLoading: isUpdating }] = useUpdateSourceMutation();

  const { data: source, isLoading: isSourceLoading, isFetching: isSourceFetching } = useGetSourceByIdQuery(
    sourceId,
    { skip: !open || !isEdit, refetchOnMountOrArgChange: true }
  );

  const { data: fetchedTopics = [], isLoading: fetchedTopicsLoading, isFetching: fetchedTopicsFetching } =
    useGetSourceTopicsQuery(undefined, { skip: !open || topics.length > 0 });

  const topicOptions = topics.length > 0 ? topics : fetchedTopics;
  const topicOptionsLoading = topics.length > 0 ? topicsLoading : fetchedTopicsLoading || fetchedTopicsFetching;

  const showSkeleton = isEdit && (isSourceLoading || isSourceFetching) && !source;

  const methods = useForm({
    resolver: zodResolver(isEdit ? EditSourceSchema : SourceSchema),
    defaultValues: EMPTY_VALUES,
    mode: 'onTouched',
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (!open) return;

    if (!isEdit) {
      reset(EMPTY_VALUES);
      return;
    }

    if (source) reset(toFormValues(source, sourceId));
  }, [open, isEdit, source, sourceId, reset]);

  const handleClose = () => {
    onClose();
    reset(EMPTY_VALUES);
  };

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      country: SOURCE_COUNTRY,
      language: SOURCE_LANGUAGE,
      organisation: values.organisation,
      authors: values.authors,
      title: values.title,
      year: values.year,
      publication: values.publication,
      doi: values.doi || null,
      link: values.link,
      topics: values.topics,
      motors: values.motors,
      patient_label: values.patient_label,
      evidence_level: values.evidence_level,
      notes: values.notes || '',
    };

    const response = isEdit
      ? await updateSource({ id: sourceId, data: payload })
      : await createSource({ id: values.id, reason: values.reason, ...payload });

    if (isSourceRequestFailure(response?.data, response?.error)) {
      if (!response?.error) {
        toast.error(response?.data?.message || `Unable to ${isEdit ? 'update' : 'add'} this source.`);
      }
      return;
    }

    toast.success(response?.data?.message || (isEdit ? 'Source updated successfully' : 'Source added successfully'));
    handleClose();
  });

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 0 }}>{isEdit ? 'Edit Source' : 'Add Source'}</DialogTitle>

      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          {showSkeleton ? (
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mt: 2 }}>
              {Array.from({ length: 8 }).map((_, index) => (
                // eslint-disable-next-line react/no-array-index-key
                <Skeleton key={index} variant="rounded" height={56} />
              ))}
            </Box>
          ) : (
          <>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              mt: 2,
            }}
          >
            <Field.Text name="id" label="ID" placeholder="US-AHA-HF-2022" disabled={isEdit} />

            <Field.Text name="year" label="Year" placeholder="2022" type="number" />

            <Field.Text name="title" label="Title" sx={{ gridColumn: '1 / -1' }} />

            <Field.Text name="organisation" label="Organisation" sx={{ gridColumn: '1 / -1' }} />

            <Field.Text name="authors" label="Authors" sx={{ gridColumn: '1 / -1' }} />

            <Field.Text name="publication" label="Publication" sx={{ gridColumn: '1 / -1' }} />

            <Field.Text name="doi" label="DOI" placeholder="10.1161/CIR.0000000000001063" />

            <Field.Text name="link" label="Link" placeholder="https://" />

            <Field.MultiSelect
              name="topics"
              label="Topics"
              chip
              checkbox
              fullWidth
              disabled={topicOptionsLoading}
              options={topicOptions}
              placeholder={topicOptionsLoading ? 'Loading topics...' : 'Select topics'}
              helperText={
                topicOptionsLoading
                  ? 'Loading topics...'
                  : topicOptions.length === 0
                    ? 'No topics available'
                    : undefined
              }
              slotProps={{
                select: { MenuProps: { PaperProps: { sx: { maxHeight: 280 } } } },
              }}
            />

            <Field.MultiSelect
              name="motors"
              label="Motors"
              chip
              checkbox
              fullWidth
              options={SOURCE_MOTOR_OPTIONS}
              placeholder="Select motors"
            />

            <Field.Select name="evidence_level" label="Evidence Level" sx={{ gridColumn: { sm: '1 / -1' } }}>
              <MenuItem value="">Select Evidence Level</MenuItem>
              <Divider sx={{ borderStyle: 'dashed' }} />
              {SOURCE_EVIDENCE_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Field.Select>

            <Field.Text name="patient_label" label="Patient Label" sx={{ gridColumn: '1 / -1' }} />

            <Field.Text name="notes" label="Notes" multiline minRows={2} sx={{ gridColumn: '1 / -1' }} />

            {!isEdit && (
              <Field.Text name="reason" label="Reason" multiline minRows={2} sx={{ gridColumn: '1 / -1' }} />
            )}
          </Box>
          </>
          )}
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={handleClose}>
            Cancel
          </Button>

          <LoadingButton
            type="submit"
            variant="contained"
            disabled={showSkeleton}
            loading={isSubmitting || isCreating || isUpdating}
          >
            {isEdit ? 'Save Changes' : 'Add Source'}
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

SourceFormModal.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  sourceId: PropTypes.string,
  topics: PropTypes.array,
  topicsLoading: PropTypes.bool,
};
