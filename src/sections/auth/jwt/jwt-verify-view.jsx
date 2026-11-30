'use client';

import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';

import {
  Box,
  Grid,
  Stack,
  Typography,
  Link,
} from '@mui/material';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useRouter, useSearchParams } from 'src/routes/hooks';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Logo } from 'src/components/logo';
import { Form, Field } from 'src/components/hook-form';
import { useForgotPasswordMutation, useVerifyOTPMutation } from 'src/store/Reducer/auth';

/* ---------------- SCHEMA ---------------- */
const VerifySchema = zod.object({
  email: zod
    .string()
    .min(1, 'Email is required')
    .email('Email must be a valid email address'),
  code: zod.string().min(6, 'Enter 6-digit code'),
});

/* ---------------- VIEW ---------------- */
export default function JWTVerifyView() {

  const router = useRouter();

  const searchParams = useSearchParams();

  const [verifyOTP] = useVerifyOTPMutation();

  const [forgotPassword] = useForgotPasswordMutation();


  const email = searchParams.get('email');
  const code = searchParams.get('activation_code');

  const methods = useForm({
    mode: 'onChange',
    resolver: zodResolver(VerifySchema),
    defaultValues: {
      email: '',
      code: '',
    },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
  } = methods;

  useEffect(() => {
    if (email) setValue('email', email);
    if (code) setValue('code', code);
  }, [email, code, setValue]);

  const onSubmit = handleSubmit(async (data) => {
    try {

      const { email, code: otp } = data;

      let response = await verifyOTP({
        email,
        otp,
        forgot_verify: true
      });

      if (!response.error) {
        toast.success('OTP verified successfully!');
        router.push(paths.auth.jwt.newPassword, { state: { email } });

        methods.reset();
      }
    } catch (error) {
      toast.error('Verification failed');
    }
  });

  const handleResetCode = async () => {
    let response = await forgotPassword({
      data: {
        email: methods.getValues('email')
      }
    });

    if (!response?.error) {
      toast.success('OTP resent successfully!');
      // window.location.pathname
      router.push(`${paths.auth.jwt.resetPassword}?email=${methods.getValues('email')}&activation_code=${response?.data?.data?.otp}`);
      // router.push(`${window.navigator.}?email=${methods.getValues('email')}&activation_code=${response?.data?.data?.otp}`);
    }
  }



  /* ---------------- HEAD ---------------- */
  const renderHead = (
    <Stack spacing={1.5} sx={{ mb: 5 }}>
      <Typography variant="h5">Verify your email</Typography>

      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        Enter the 6-digit code we sent to your email address.
      </Typography>
    </Stack>
  );

  /* ---------------- FORM ---------------- */
  const renderForm = (
    <Stack spacing={3}>
      <Field.Text
        name="email"
        label="Email address"
        InputLabelProps={{ shrink: true }}
        inputProps={{
          readOnly: true
        }}
      />

      <Field.Code name="code" />

      <LoadingButton
        fullWidth
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
        loadingIndicator="Verifying..."
      >
        Verify
      </LoadingButton>

      <Typography variant="body2" textAlign="center">
        Didn’t receive the code?{' '}
        <Link variant="subtitle2" sx={{ cursor: 'pointer' }} onClick={handleResetCode}>
          Resend code
        </Link>
      </Typography>

      <Link
        component={RouterLink}
        href={paths.auth.jwt.signIn}
        variant="subtitle2"
        color="inherit"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Iconify icon="eva:arrow-ios-back-fill" width={16} sx={{ mr: 0.5 }} />
        Return to sign in
      </Link>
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
              Verify your email to securely activate your doctor account and
              continue using the platform.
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

            <Form methods={methods} onSubmit={onSubmit}>
              {renderForm}
            </Form>

            <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 2 }}>
              <Iconify icon="solar:mailbox-bold" width={16} />
              <Typography variant="caption" color="text.secondary">
                Email verification required
              </Typography>
            </Stack>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
