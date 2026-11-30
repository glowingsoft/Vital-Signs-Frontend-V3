import PropTypes from 'prop-types';
import { z as zod } from 'zod';
import { useEffect, useCallback } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { LoadingButton } from '@mui/lab';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
} from '@mui/material';

import { GENDER_OPTIONS } from 'src/_mock';
import { useBoolean } from 'src/hooks/use-boolean';
import { useLazyGetAlldoctorQuery } from 'src/store/Reducer/doctor-api';
import {
  useGetSupervisorByIdQuery,
  useCreateSupervisorMutation,
  useUpdateSupervisorMutation,
  useAssignDoctorsToSupervisorMutation,
  useRemoveDoctorFromSupervisorMutation,
} from 'src/store/Reducer/supervisor-api';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { Field, Form } from 'src/components/hook-form';

// ----------------------------------------------------------------------

// Only these two timezones are supported; the country sent to the API is derived from the timezone.
const TIMEZONE_OPTIONS = [
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (US)', country: 'US', region: 'CA' },
  { value: 'America/Mexico_City', label: 'America/Mexico_City (MX)', country: 'MX', region: 'MX' },
];

const REGION_OPTIONS = ['CA', 'MX'];

const EMPTY_VALUES = {
  name: '',
  email: '',
  password: '',
  phone: '',
  gender: '',
  timezone: '',
  region: '',
  license_number: '',
  license_state: '',
  doctors: [],
};

const baseShape = {
  name: zod
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters')
    .regex(/^\p{L}[\p{L}\s.'-]*$/u, 'Name can only contain letters, spaces, dots, hyphens and apostrophes'),

  email: zod
    .string()
    .trim()
    .min(1, 'Email is required')
    .max(100, 'Email must be at most 100 characters')
    .email('Enter a valid email address')
    .transform((value) => value.toLowerCase()),

  phone: zod
    .string()
    .trim()
    .regex(/^\+[1-9]\d{7,14}$/, 'Use international format, e.g. +15551234567'),

  // NOTE: gender/timezone/region use string + refine (not zod.enum) on purpose: a failed enum
  // aborts the whole object, which would skip the cross-field region/timezone check below
  // until every other field was valid.
  gender: zod
    .string()
    .min(1, 'Gender is required')
    .refine((value) => ['male', 'female'].includes(value), 'Select a valid gender'),

  timezone: zod
    .string()
    .min(1, 'Timezone is required')
    .refine((value) => TIMEZONE_OPTIONS.some((option) => option.value === value), 'Select a valid timezone'),

  region: zod
    .string()
    .min(1, 'Region is required')
    .refine((value) => REGION_OPTIONS.includes(value), 'Select a valid region'),

  license_number: zod
    .string()
    .trim()
    .regex(/^[A-Za-z0-9-]{4,20}$/, 'License number must be 4-20 letters, numbers or hyphens'),

  license_state: zod
    .string()
    .trim()
    .regex(/^[A-Za-z]{2,3}$/, 'License state must be a 2-3 letter code, e.g. CA')
    .transform((value) => value.toUpperCase()),

  doctors: zod.array(zod.any()).optional(),
};

// The selected region must belong to the selected timezone (e.g. Mexico timezone can't use region CA)
const withRegionCheck = (schema) =>
  schema.superRefine((data, ctx) => {
    const timezone = TIMEZONE_OPTIONS.find((option) => option.value === data.timezone);

    if (timezone && data.region && data.region !== timezone.region) {
      ctx.addIssue({
        code: zod.ZodIssueCode.custom,
        path: ['region'],
        message: `Region ${data.region} is not valid for the ${timezone.value} timezone. Select ${timezone.region}.`,
      });
    }
  });

const createSchema = withRegionCheck(
  zod.object({
  ...baseShape,
  password: zod
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(64, 'Password must be at most 64 characters')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/\d/, 'Password must contain at least one number'),
  })
);

const editSchema = withRegionCheck(zod.object(baseShape));

// ----------------------------------------------------------------------

/**
 * Create / edit supervisor modal.
 * Pass `supervisorId` to edit; omit it to create.
 */
export default function SupervisorFormModal({ open, onClose, supervisorId }) {
  const isEdit = !!supervisorId;

  const password = useBoolean();

  const [createSupervisor] = useCreateSupervisorMutation();
  const [updateSupervisor] = useUpdateSupervisorMutation();
  const [assignDoctorsToSupervisor] = useAssignDoctorsToSupervisorMutation();
  const [removeDoctorFromSupervisor] = useRemoveDoctorFromSupervisorMutation();

  const { data: supervisor, isFetching: isSupervisorLoading } = useGetSupervisorByIdQuery(
    { id: supervisorId },
    { skip: !open || !isEdit, refetchOnMountOrArgChange: true }
  );

  const [fetchDoctors] = useLazyGetAlldoctorQuery();

  // One page of doctors for the paginated, searchable doctors dropdown
  const fetchDoctorPage = useCallback(
    async ({ page, limit, search }) => {
      const result = await fetchDoctors({ pageno: page, limit, search }).unwrap();

      return {
        options: (result?.data || []).map((doctor) => ({
          value: doctor._id,
          label: doctor?.user?.name || doctor?.user?.email || 'Unnamed doctor',
        })),
        total: result?.meta?.total_length || 0,
      };
    },
    [fetchDoctors]
  );

  const methods = useForm({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
    defaultValues: EMPTY_VALUES,
    mode: 'onChange',
  });

  const {
    reset,
    trigger,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  // Re-validate region whenever timezone/region change so a mismatch error shows immediately
  const [timezoneValue, regionValue] = useWatch({ control, name: ['timezone', 'region'] });

  useEffect(() => {
    if (timezoneValue && regionValue) trigger('region');
  }, [timezoneValue, regionValue, trigger]);

  // Reset the form whenever the modal opens (and when edit data arrives)
  useEffect(() => {
    if (!open) return;

    if (!isEdit) {
      reset(EMPTY_VALUES);
      return;
    }

    if (supervisor) {
      reset({
        ...EMPTY_VALUES,
        name: supervisor.user?.name || '',
        email: supervisor.user?.email || '',
        phone: supervisor.user?.phone || '',
        gender: supervisor.user?.gender || '',
        timezone: TIMEZONE_OPTIONS.some((o) => o.value === supervisor.user?.timezone)
          ? supervisor.user.timezone
          : '',
        region: REGION_OPTIONS.includes(supervisor.region) ? supervisor.region : '',
        license_number: supervisor.license_number || '',
        license_state: supervisor.license_state || '',
        doctors: (supervisor.doctors || []).map((doctor) => ({
          value: doctor._id,
          label: doctor.name || 'Unnamed doctor',
        })),
      });
    }
  }, [open, isEdit, supervisor, reset]);

  const handleClose = () => {
    onClose();
    reset(EMPTY_VALUES);
  };

  const isFailedResponse = (response) => {
    const body = response?.data;
    return (
      Boolean(response?.error) ||
      body?.success === false ||
      (typeof body?.statusCode === 'number' && body.statusCode >= 400)
    );
  };

  const showRequestError = (response, fallback = 'Something went wrong. Please try again.') => {
    const errorBody = response?.error?.data;
    const body = response?.data;

    // HTTP errors are already toasted by the shared base query. A 2xx body
    // with success: false is not, so surface that message here and keep the form open.
    if (!response?.error) {
      toast.error(body?.message || fallback);
    } else if (!errorBody?.message && !errorBody?.error) {
      toast.error(fallback);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    const { doctors, ...rest } = values;
    const nextDoctorIds = (doctors || []).map((doctor) => doctor.value);
    const country = TIMEZONE_OPTIONS.find((option) => option.value === values.timezone)?.country;

    if (!isEdit) {
      const response = await createSupervisor({
        ...rest,
        country,
        doctors: nextDoctorIds,
      });

      if (isFailedResponse(response)) {
        showRequestError(response);
        return;
      }

      toast.success(response?.data?.message);
      handleClose();
      return;
    }

    // Doctors cannot be added or removed through the supervisor PUT payload.
    const response = await updateSupervisor({
      id: supervisorId,
      data: { ...rest, country },
    });

    if (isFailedResponse(response)) {
      showRequestError(response);
      return;
    }

    const originalDoctorIds = (supervisor?.doctors || []).map((doctor) => doctor._id);
    const addedDoctorIds = nextDoctorIds.filter((id) => !originalDoctorIds.includes(id));
    const removedDoctorIds = originalDoctorIds.filter((id) => !nextDoctorIds.includes(id));

    if (addedDoctorIds.length) {
      const assignResponse = await assignDoctorsToSupervisor({
        id: supervisorId,
        data: { doctors: addedDoctorIds, move: false },
      });

      if (isFailedResponse(assignResponse)) {
        showRequestError(assignResponse, 'Supervisor updated, but assigning doctors failed.');
        return;
      }
    }

    const removeResults = await Promise.all(
      removedDoctorIds.map((doctorId) =>
        removeDoctorFromSupervisor({ id: supervisorId, doctorId })
      )
    );
    const failedRemove = removeResults.find(isFailedResponse);

    if (failedRemove) {
      showRequestError(failedRemove, 'Supervisor updated, but removing a doctor failed.');
      return;
    }

    toast.success(response?.data?.message);
    handleClose();
  });

  const passwordAdornment = {
    endAdornment: (
      <InputAdornment position="end">
        <IconButton onClick={password.onToggle} edge="end">
          <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
        </IconButton>
      </InputAdornment>
    ),
  };

  const showSkeleton = isEdit && isSupervisorLoading;

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 0 }}>{isEdit ? 'Edit Supervisor' : 'Create Supervisor'}</DialogTitle>

      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          {showSkeleton ? (
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mt: 2 }}>
              {Array.from({ length: 10 }).map((_, index) => (
                // eslint-disable-next-line react/no-array-index-key
                <Skeleton key={index} variant="rounded" height={54} />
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
                  mb: 2,
                }}
              >
                <Field.Text name="name" label="Full Name" />

                <Field.Text name="email" label="Email Address" />

                <Field.Phone name="phone" label="Phone Number" withCountrySelect />

                <Field.Select name="gender" label="Gender">
                  <MenuItem value="">Select Gender</MenuItem>
                  <Divider sx={{ borderStyle: 'dashed' }} />
                  {GENDER_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Field.Select>

                <Field.Select name="timezone" label="Timezone">
                  <MenuItem value="">Select Timezone</MenuItem>
                  <Divider sx={{ borderStyle: 'dashed' }} />
                  {TIMEZONE_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Field.Select>

                <Field.Select name="region" label="Region">
                  <MenuItem value="">Select Region</MenuItem>
                  <Divider sx={{ borderStyle: 'dashed' }} />
                  {REGION_OPTIONS.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Field.Select>

                <Field.Text name="license_state" label="License State" placeholder="CA" />

                <Field.Text name="license_number" label="License Number" />

                {!isEdit && (
                  <Field.Text
                    name="password"
                    label="Password"
                    placeholder="8+ characters"
                    type={password.value ? 'text' : 'password'}
                    InputProps={passwordAdornment}
                  />
                )}
              </Box>

              <Field.AsyncAutocomplete
                name="doctors"
                label="Doctors"
                placeholder="Select doctors"
                multiple
                fetchPage={fetchDoctorPage}
                limit={50}
                sx={{ width: '100%' }}
              />
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" onClick={handleClose}>
            Cancel
          </Button>

          <LoadingButton
            type="submit"
            variant="contained"
            color="primary"
            disabled={showSkeleton}
            loading={isSubmitting}
          >
            {isEdit ? 'Save Changes' : 'Create Supervisor'}
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

SupervisorFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  supervisorId: PropTypes.string,
};
