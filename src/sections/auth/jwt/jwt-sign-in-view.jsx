import { zodResolver } from '@hookform/resolvers/zod';
import LoadingButton from '@mui/lab/LoadingButton';
import { Alert, Box, Button, Grid, IconButton, InputAdornment, Link, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { Field, Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { Logo } from 'src/components/logo';
import { toast } from 'src/components/snackbar';
import { useBoolean } from 'src/hooks/use-boolean';
import { RouterLink } from 'src/routes/components';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { useLoginMutation } from 'src/store/Reducer/auth';
import { setUser } from 'src/store/slices/userSlice';
import { getDeviceType } from 'src/utils/getDeviceType';
import { z as zod } from 'zod';

export const JwtSignInView = () => {
  const SignInSchema = zod.object({
    email: zod.string().min(1, { message: 'Email is required!' }).email({ message: 'Email must be a valid email address!' }),
    password: zod.string().min(1, { message: 'Password is required!' }).min(6, { message: 'Password must be at least 6 characters!' }),
  });

  const password = useBoolean();

  const router = useRouter();

  const dispatch = useDispatch();

  const [errorMsg, setErrorMsg] = useState('');

  const [login] = useLoginMutation();

  const defaultValues = {
    email: '',
    password: '',
  };

  const methods = useForm({
    resolver: zodResolver(SignInSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const goTo = (permission) => {
    switch (permission) {
      case 1:
        router.push(paths.adminDashboard.root);
        break;
      case 2:
        router.push(paths.dashboard.root);
        break;
      default:
        router.push('/');
        break;
    }
  };

  const onSubmit = handleSubmit(async (data) => {
    // const device_type = getDeviceType();

    const payload = {
      email: data.email.trim().toLowerCase(),
      password: data.password,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      user_type: data.email.includes('admin') ? 'admin' : 'user',
      device_id: '123',
      device_type: 'web',
    };

    try {
      let response = await login(payload);

      console.log('response', response);

      if (!response.error) {
        const user_type = response?.data.data.user?.user_type;

        const permission = user_type;

        if (permission !== 2) {
          toast.error('Only Doctors can login here');
          return;
        }

        const UpdatedUserData = {
          ...response?.data.data?.user,
          access_token: response.data.data.token_res.access_token.token,
          refresh_token: response.data.data.token_res.refresh_token.token,
          permission,
        };
        dispatch(setUser(UpdatedUserData));
        goTo(user_type);

        reset();
        toast.success(response.data.message);
      }
    } catch (error) {
      setErrorMsg(typeof error === 'string' ? error : error.message);
      handleApiError(error);
    }
  });

  const renderHead = (
    <Stack spacing={1.5} sx={{ mb: 5 }}>
      <Typography variant="h5">Sign in to your account</Typography>

      <Stack direction="row" spacing={0.5}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {`Don't have an account?`}
        </Typography>

        <Link component={RouterLink} href={paths.auth.jwt.signUp} variant="subtitle2">
          Get started
        </Link>
      </Stack>
    </Stack>
  );

  const renderForm = (
    <Stack spacing={3}>
      <Field.Text name="email" label="Email address" InputLabelProps={{ shrink: true }} />

      <Stack spacing={1.5}>
        <Field.Text
          name="password"
          label="Password"
          placeholder="6+ characters"
          type={password.value ? 'text' : 'password'}
          InputLabelProps={{ shrink: true }}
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

        <Link component={RouterLink} href={paths.auth.jwt.forgotPassword} variant="body2" color="inherit" sx={{ alignSelf: 'flex-end' }}>
          Forgot password?
        </Link>
      </Stack>

      <LoadingButton fullWidth color="inherit" size="large" type="submit" variant="contained" loading={isSubmitting} loadingIndicator="Sign in...">
        Sign in
      </LoadingButton>
    </Stack>
  );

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
          <Stack
            spacing={3}
            sx={{
              display: 'flex',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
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

            <Typography variant="body1" sx={{ maxWidth: 500, opacity: 0.9 }}>
              Streamline your healthcare operations with our comprehensive doctor portal. Manage
              {/* doctors, */} appointments, patients, and more efficiently.
            </Typography>
          </Stack>

          <Grid container spacing={2} sx={{ mt: 4 }}>
            {/* STATS */}
            {[
              // { label: 'Doctors', value: '500+' },
              { label: 'Patients', value: '10K+' },
              { label: 'Appointments', value: '50K+' },
              // { label: 'Uptime', value: '99.9%' },
            ].map((item) => (
              <Grid item xs={6} key={item.label}>
                <Box
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.15)',
                    borderRadius: 2,
                    p: 2,
                    textAlign: 'center',
                  }}
                >
                  <Typography variant="h4" fontWeight={700}>
                    {item.value}
                  </Typography>
                  <Typography variant="body2">{item.label}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* RIGHT SIDE */}
        <Grid
          item
          xs={12}
          md={6}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: { xs: 3, md: 6 },
            position: 'relative',
          }}
        >
          {import.meta.env.VITE_MODE === 'development' && (
            <Box sx={{ position: 'absolute', top: 10, right: 16, display: 'flex', alignItems: 'flex-end', gap: 0.5, flexDirection: 'column' }}>
              <Typography color="text.secondary" sx={{ fontSize: 10 }}>
                Development Mode
              </Typography>
              <Button component={RouterLink} href="/super-admin/login" size="small" variant="outlined" color="inherit" sx={{ fontSize: 12 }}>
                SuperAdmin Login
              </Button>
            </Box>
          )}

          <Box sx={{ width: '100%', maxWidth: 420 }}>
            {/* <Typography variant="h4" fontWeight={700} gutterBottom>
              Welcome Back!
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={4}>
              Sign in to access your doctor dashboard
            </Typography> */}
            {renderHead}

            {!!errorMsg && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {errorMsg}
              </Alert>
            )}
            <Form methods={methods} onSubmit={onSubmit}>
              {renderForm}
            </Form>

            <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 2 }}>
              <Iconify icon="solar:lock-password-bold" width={16} />
              <Typography variant="caption" color="text.secondary">
                Secure login · 256-bit encryption
              </Typography>
            </Stack>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
