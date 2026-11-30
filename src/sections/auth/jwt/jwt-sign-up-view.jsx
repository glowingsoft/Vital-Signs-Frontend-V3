

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z as zod } from 'zod';

import LoadingButton from '@mui/lab/LoadingButton';
import {
  Alert,
  Box,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Link,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';

import { RouterLink } from 'src/routes/components';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { useBoolean } from 'src/hooks/use-boolean';

import { Field, Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { Logo } from 'src/components/logo';

import { useUploadNewFileMutation } from 'src/store/Reducer/file';
import { useGetAllSpecialityQuery } from 'src/store/Reducer/speciality-api';
import { useSignupMutation } from 'src/store/Reducer/auth';
import { useDispatch } from 'react-redux';
import { toast } from 'src/components/snackbar';
import { setUser } from 'src/store/slices/userSlice';

/* ---------------- SCHEMA ---------------- */
const SignUpSchema = zod.object({

  avatar: zod.any(),

  name: zod.string().min(2, 'Name must be at least 2 characters').max(50, 'Name must be at most 50 characters'),

  email: zod.string().email('Email must be a valid email address'),

  password: zod.string().min(6, 'Password must be at least 6 characters'),

  confirmPassword: zod
    .string()
    .min(6, 'Confirm Password must be at least 6 characters')
  ,
  gender: zod.string().min(2, 'Gender is required'),

  country: zod.string().min(2, 'Country is required'),

  about: zod.string().max(500, 'About must be at most 500 characters').optional(),

  speciality: zod.array(zod.object({
    label: zod.string(),
    value: zod.string(),
  }).refine((value) => value !== null, {
    message: 'Speciality is required',
  })).min(1, { message: 'Speciality is required' }),
  noOfExperience: zod.string().min(0, { message: 'No. of Experience must be at least 0' }).max(50, { message: 'No. of Experience must be at most 50' }),

  phoneNumber: zod.string().min(10, 'Phone number must be at least 10 digits').max(15, 'Phone number must be at most 15 digits'),
})



const defaultValues = {
  avatar: null,
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  gender: '',
  country: '',
  speciality: [],
  phoneNumber: '',
  noOfExperience: '',
  about: '',
}

/* ---------------- VIEW ---------------- */
export function JwtSignUpView() {

  const router = useRouter();

  const dispatch = useDispatch();

  const password = useBoolean();

  const [errorMsg, setErrorMsg] = useState('');

  const { data, isLoading } = useGetAllSpecialityQuery({ pageno: 0 });

  const [UploadNewFile] = useUploadNewFileMutation();

  const [signUp] = useSignupMutation();

  const [specialitys, setSpeciality] = useState([]);

  const methods = useForm({
    resolver: zodResolver(SignUpSchema),
    defaultValues,
    mode: 'onChange'

  });

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (data) {
      setSpeciality(data?.data?.map((speciality) => ({
        value: speciality._id,
        label: speciality.title
      })))
    }
  }, [data])

  const onSubmit = handleSubmit(async (data) => {

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const { name, email, password, country, speciality, gender, noOfExperience, phoneNumber: phone, avatar, about } = data;

    try {

      let imageName = "";

      let specialityIds = speciality?.map((item) => item.value);

      if (typeof avatar === "object" && avatar !== null) {

        let uploadFileResponse = await UploadNewFile(avatar);

        imageName = uploadFileResponse?.data?.name;
      }

      let response = await signUp({
        name,
        image: imageName,
        email,
        phone,
        password,
        country,
        specialties: specialityIds,
        gender,
        experience: noOfExperience,
        about,
        user_type: 2,
        timezone
      });


      if (!response.error) {

        const user_type = response?.data.data.user?.user_type;

        const permission = user_type

        const UpdatedUserData = {
          ...response?.data.data?.user,

          access_token: response?.data?.data?.token_res?.access_token?.token,
          refresh_token: response?.data?.data?.token_res?.refresh_token?.token,
          permission,
        }

        dispatch(setUser(UpdatedUserData));

        console.log()

        reset();
        toast.success('OTP sent to your email. Please verify to complete the signup process.');

        router.push(paths.verify, { state: { email, code: response?.data?.data?.user?.otp } })
      }



    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Signup failed');
    }
  });

  /* ---------------- HEAD ---------------- */
  const renderHead = (
    <Stack spacing={1.5} sx={{ mb: 5 }}>
      <Typography variant="h5">Create your doctor account</Typography>

      <Stack direction="row" spacing={0.5}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Already have an account?
        </Typography>

        <Link component={RouterLink} href={paths.auth.jwt.signIn} variant="subtitle2">
          Sign in
        </Link>
      </Stack>
    </Stack>
  );

  /* ---------------- FORM ---------------- */
  const renderForm = (
    <Stack spacing={3}>

      <Field.UploadAvatar name="avatar" label="Profile picture" />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>

        <Field.Text name="name" label="Name" />

      </Stack>

      <Field.Text name="email" label="Email address" />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>

        <Field.Select name="gender" label="Gender">

          <MenuItem value="">Select the gender</MenuItem>
          <Divider sx={{ borderStyle: "dashed" }} />
          <MenuItem value="male">Male</MenuItem>
          <MenuItem value="female">Female</MenuItem>

        </Field.Select>

        <Field.CountrySelect
          fullWidth
          name="country"
          label="Country"
        />
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>

        <Field.Phone name="phoneNumber" label="Phone number" />

        <Field.Select name="noOfExperience" label="No. of Experience"   >

          <MenuItem value="">Select experience</MenuItem>
          <Divider sx={{ borderStyle: "dashed" }} />

          {Array.from({ length: 51 }, (_, i) => (

            <MenuItem key={i} value={(i === 0 || i === 1) ? ` ${i} year` : ` ${i} years`}>
              {i} {(i === 0 || i === 1) ? ` year` : `  years`}
            </MenuItem>
          ))}
        </Field.Select>

      </Stack>

      <Field.Autocomplete

        name="speciality"
        label="Speciality"
        options={specialitys}
        multiple
        loading={isLoading}
        sx={{ width: '100%' }}

        getOptionLabel={(option) => option.label}

        isOptionEqualToValue={(option, value) => option.value === value.value}

        renderOption={(props, option) => (
          <li {...props} key={option.value}>
            {option.label}
          </li>
        )}
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>

        <Field.Text
          name="password"
          label="Password"
          placeholder="6+ characters"
          type={password.value ? 'text' : 'password'}
          // InputLabelProps={{ shrink: true }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={password.onToggle} edge="end">
                  <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        <Field.Text
          name="confirmPassword"
          label="Confirm Password"
          placeholder="6+ characters"
          type={password.value ? 'text' : 'password'}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={password.onToggle} edge="end">
                  <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Stack>

      <Field.Text name="about" label="About" multiline rows={2} />

      <LoadingButton
        fullWidth
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
        loadingIndicator="Creating account..."
      >
        Create account
      </LoadingButton>
    </Stack>
  );

  /* ---------------- LAYOUT ---------------- */
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Grid container minHeight="100vh">
        {/* LEFT SIDE */}
        <Grid
          item
          xs={12}
          md={6}
          sx={{
            display: { xs: 'none', md: 'flex' },
            bgcolor: 'primary.main',
            color: '#fff',
            p: 6,
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Stack spacing={3} alignItems="center" textAlign="center">
            <Box
              sx={{
                width: 100,
                height: 100,
                bgcolor: '#fff',
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Logo />
            </Box>

            <Box>
              <Typography variant="h3" fontWeight={700}>
                Vital Signs
              </Typography>
              <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                Doctor Portal
              </Typography>
            </Box>

            <Typography variant="body1" sx={{ maxWidth: 480, opacity: 0.9 }}>
              Join our healthcare platform and manage patients,
              appointments, and records securely.
            </Typography>
          </Stack>
        </Grid>

        {/* RIGHT SIDE */}
        <Grid
          item
          xs={12}
          md={6}
          display="flex"
          alignItems="center"
          justifyContent="center"
          p={{ xs: 3, md: 6 }}
        >
          <Box sx={{ width: '100%', maxWidth: 420 }}>
            {renderHead}

            {!!errorMsg && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {errorMsg}
              </Alert>
            )}

            <Form methods={methods} onSubmit={onSubmit}>
              {renderForm}
            </Form>

            <Typography
              variant="caption"
              color="text.secondary"
              textAlign="center"
              sx={{ mt: 3, display: 'block' }}
            >
              By signing up, you agree to our{' '}
              <Link component={RouterLink} href={paths.terms}>Terms</Link> and{' '}
              <Link component={RouterLink} href={paths.policy}>Privacy Policy</Link>
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
