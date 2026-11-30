import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Box,
  Grid,
  Stack,
  Typography,
  Link,
  Alert,
} from '@mui/material';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { EmailInboxIcon } from 'src/assets/icons';
import { Iconify } from 'src/components/iconify';
import { Logo } from 'src/components/logo';
import { Form, Field } from 'src/components/hook-form';

import { useEffect, useState } from 'react';
import { useForgotPasswordMutation, useVerifyOTPMutation } from 'src/store/Reducer/auth';
import { useLocation } from 'react-router';
import { useDispatch } from 'react-redux';
import { setUser } from 'src/store/slices/userSlice';
import { toast } from 'src/components/snackbar';
import { useRouter } from 'src/routes/hooks';

// ----------------------------------------------------------------------

export const VerifySchema = zod.object({
  code: zod
    .string()
    .min(6, { message: 'Enter the 6-digit verification code' }),
  email: zod
    .string()
    .email({ message: 'Invalid email address' }),
});

// ----------------------------------------------------------------------

export function SplitVerifyView() {


  const dispatch = useDispatch();

  const router = useRouter();

  const [errorMsg, setErrorMsg] = useState('');

  const [verifyOTP] = useVerifyOTPMutation();

  const [forgotPassword] = useForgotPasswordMutation();

  const { state } = useLocation();

  useEffect(() => {
    if (state) {
      methods.reset(state);
    }
  }, [state])


  const methods = useForm({
    resolver: zodResolver(VerifySchema),
    defaultValues: {
      email: '', // static / prefilled
      code: '',
    },
  });

  const {
    handleSubmit,
    reset,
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
  }

  const handleResetCode = async () => {
    let response = await forgotPassword({
      data: { email: methods.getValues('email') }
    });

    if (!response?.error) {
      toast.success('OTP resent successfully!');

      reset({
        email: methods.getValues('email'),
        code: response?.data?.data?.otp
      })
    }
  }


  const onSubmit = handleSubmit(async (data) => {
    try {
      const { email, code: otp } = data;

      let response = await verifyOTP({
        email,
        otp,
        forgot_verify: false
      });

      if (!response.error) {
        toast.success('OTP verified successfully!');

        const user_type = response?.data.data.user?.user_type;

        const permission = user_type;

        const UpdatedUserData = {
          ...response?.data.data?.user,
          access_token: response?.data?.data?.token_res?.access_token?.token,
          refresh_token: response?.data?.data?.token_res?.refresh_token?.token,
          permission,
        }

        dispatch(setUser(UpdatedUserData));
        goTo(user_type);

        reset();
      }

      console.log('VERIFY DATA:', data);
    } catch (error) {
      console.log(error)
      setErrorMsg('Invalid or expired verification code');
    }
  });

  return (
    <Box minHeight="100vh">
      <Grid container minHeight="100vh">

        {/* LEFT BRANDING PANEL */}
        <Grid
          item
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
                width: 96,
                height: 96,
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

            <Typography sx={{ maxWidth: 420, opacity: 0.9 }}>
              Securely verify your email to activate your doctor account
              and start managing patients with confidence.
            </Typography>
          </Stack>
        </Grid>

        {/* RIGHT VERIFY FORM */}
        <Grid
          item
          xs={12}
          md={6}
          display="flex"
          alignItems="center"
          justifyContent="center"
          px={{ xs: 3, md: 6 }}
        >
          <Box width="100%" maxWidth={420}>

            {/* HEADER */}
            <Stack spacing={3} textAlign="center" mb={5}>
              <EmailInboxIcon sx={{ mx: 'auto' }} />

              <Typography variant="h5">
                Verify your email
              </Typography>

              <Typography variant="body2" color="text.secondary">
                We’ve sent a 6-digit verification code to your email.
                Enter it below to complete your registration.
              </Typography>
            </Stack>

            {!!errorMsg && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {errorMsg}
              </Alert>
            )}

            <Form methods={methods} onSubmit={onSubmit}>
              <Stack spacing={3}>

                {/* EMAIL (STATIC) */}
                <Field.Text
                  name="email"
                  label="Email address"
                  disabled
                />

                {/* OTP */}
                <Field.Code name="code" />

                <LoadingButton
                  fullWidth
                  size="large"
                  type="submit"
                  variant="contained"
                  loading={isSubmitting}
                  loadingIndicator="Verifying..."
                >
                  Verify Account
                </LoadingButton>

                {/* RESEND */}
                <Typography variant="body2" textAlign="center">
                  Didn’t receive the code?{' '}
                  <Link sx={{ cursor: 'pointer' }} onClick={handleResetCode}>
                    Resend
                  </Link>
                </Typography>

                {/* BACK TO LOGIN */}
                <Link
                  component={RouterLink}
                  href={paths.auth.jwt.signIn}
                  color="inherit"
                  variant="subtitle2"
                  sx={{
                    mx: 'auto',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <Iconify
                    icon="eva:arrow-ios-back-fill"
                    width={16}
                    sx={{ mr: 0.5 }}
                  />
                  Back to sign in
                </Link>

              </Stack>
            </Form>

          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
