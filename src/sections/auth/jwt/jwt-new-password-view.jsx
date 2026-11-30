import { zodResolver } from '@hookform/resolvers/zod';
import LoadingButton from '@mui/lab/LoadingButton';
import { Box, Grid, IconButton, InputAdornment, Link, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router';
import { Field, Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { Logo } from 'src/components/logo';
import { toast } from 'src/components/snackbar';
import { RouterLink } from 'src/routes/components';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { useResetPasswordMutation } from 'src/store/Reducer/auth';
import { z as zod } from 'zod';

export default function JwtNewPasswordView() {

  const password = useState(false); // toggle for password visibility

  const { state } = useLocation();

  const confirmPassword = useState(false); // toggle for confirm password visibility

  const [resetPassword] = useResetPasswordMutation();

  const router = useRouter();

  // Validation schema for reset password
  const ResetPasswordSchema = zod.object({
    email: zod
      .string()
      .min(1, { message: 'Email is required!' })
      .email({ message: 'Email must be a valid email address!' }),
    newPassword: zod
      .string()
      .min(6, { message: 'Password must be at least 6 characters!' }),
    confirmPassword: zod
      .string()
      .min(6, { message: 'Confirm Password must be at least 6 characters!' }),
  }).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

  const defaultValues = {
    email: '',
    newPassword: '',
    confirmPassword: '',
  };

  const methods = useForm({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues,
  });


  useEffect(() => {
    if (state) {
      methods.reset(state);
    }
  }, [state])


  const { handleSubmit, formState: { isSubmitting } } = methods;

  const onSubmit = handleSubmit(async (data) => {

    let response = await resetPassword({
      data: {
        email: data.email,
        password: data.newPassword,
      }
    });
    if (!response?.error) {
      toast.success('Password reset successfully!');
      router.push(paths.auth.jwt.signIn);
      methods.reset();
    }


  });

  const renderHead = (
    <Stack spacing={1.5} sx={{ mb: 5 }}>
      <Typography variant="h5">Reset Your Password</Typography>

      <Stack direction="row" spacing={0.5}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Remembered your password?
        </Typography>

        <Link component={RouterLink} href={paths.auth.jwt.signIn} variant="subtitle2">
          Sign in
        </Link>
      </Stack>
    </Stack>
  );

  const renderForm = (
    <Stack spacing={3}>
      <Field.Text name="email" label="Email Address" InputLabelProps={{ shrink: true }} inputProps={{
        readOnly: true
      }} />

      <Field.Text
        name="newPassword"
        label="New Password"
        type={password[0] ? 'text' : 'password'}
        InputLabelProps={{ shrink: true }}

        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={() => password[1](prev => !prev)} edge="end">
                <Iconify icon={password[0] ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <Field.Text
        name="confirmPassword"
        label="Confirm Password"
        type={confirmPassword[0] ? 'text' : 'password'}
        InputLabelProps={{ shrink: true }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={() => confirmPassword[1](prev => !prev)} edge="end">
                <Iconify icon={confirmPassword[0] ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <LoadingButton
        fullWidth
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
        loadingIndicator="Resetting..."
      >
        Reset Password
      </LoadingButton>
    </Stack>
  );

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>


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
          <Stack spacing={3} sx={{
            display: 'flex',
            alignItems: 'center',
            textAlign: 'center',
          }}>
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
              Streamline your healthcare operations with our comprehensive doctor portal.
              Manage
              {/* doctors, */}
              {" "} appointments, patients, and more efficiently.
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
        >

          <Box sx={{ width: '100%', maxWidth: 420 }}>
            {renderHead}
            <Form methods={methods} onSubmit={onSubmit}>
              {renderForm}
            </Form>
          </Box>
        </Grid>
      </Grid>
    </Box>

  );
};
