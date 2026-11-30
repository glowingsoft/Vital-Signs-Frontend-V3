
import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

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
import { useRouter } from 'src/routes/hooks';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Logo } from 'src/components/logo';
import { Form, Field } from 'src/components/hook-form';
import { useForgotPasswordMutation } from 'src/store/Reducer/auth';

/* ---------------- SCHEMA ---------------- */
const ForgotPasswordSchema = zod.object({
  email: zod
    .string()
    .min(1, 'Email is required')
    .email('Email must be a valid email address'),
});

/* ---------------- VIEW ---------------- */
export default function JWTForgotPasswordView() {

  const router = useRouter();

  const [forgotPassword] = useForgotPasswordMutation();

  const methods = useForm({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      // mock delay
      // await new Promise((resolve) => setTimeout(resolve, 800));

      let response = await forgotPassword({
        data: {
          email: data.email
        }
      });

      if (!response?.error) {

        toast.success('Password reset OTP sent to your email');
        router.push(`${paths.auth.jwt.resetPassword}?email=${data.email}&activation_code=${response?.data?.data?.otp}`);
      }
    } catch (error) {
      toast.error('Something went wrong');
    }
  });

  /* ---------------- HEAD ---------------- */
  const renderHead = (
    <Stack spacing={1.5} sx={{ mb: 5 }}>
      <Typography variant="h5">Forgot your password?</Typography>

      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        Enter the email associated with your account and we’ll send you a OTP.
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
        // inputProps={{
        //   readOnly: true
        // }}
      />

      <LoadingButton
        fullWidth
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
        loadingIndicator="Sending..."
      >
        Send 
      </LoadingButton>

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
              Securely recover access to your account and continue managing
              patients and appointments.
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
              <Iconify icon="solar:shield-check-bold" width={16} />
              <Typography variant="caption" color="text.secondary">
                Secure password recovery
              </Typography>
            </Stack>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
