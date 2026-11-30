import { useTheme } from '@mui/material/styles';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z as Zod } from 'zod';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';

import DialogContent from '@mui/material/DialogContent';
import { MotionViewport } from 'src/components/animate';

import { LoadingButton } from '@mui/lab';
import { Field, Form } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';
import { useAddContactUsMutation } from 'src/store/Reducer/adminSetting';

export default function HomeContact() {

  const theme = useTheme();

  const [addContactUs, { isLoading }] = useAddContactUsMutation();

  const NewUserSchema = Zod.object({

    name: Zod.string().min(1, { message: 'Name is required!' }),
    email: Zod.string().min(1, { message: 'Email is required!' }).email({ message: 'Email must be a valid email address!' }),
    subject: Zod.string().min(1, { message: 'Subject is required!' }),
    message: Zod.string().min(1, { message: 'Message is required!' }),
  });

  const methods = useForm({
    resolver: zodResolver(NewUserSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const {
    reset,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = methods;


  const onSubmit = async (data) => {
    try {
      const response = await addContactUs({
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        type: "contact"
      });

      if (!response?.error) {
        toast.success("Message sent successfully!", { variant: 'success' });
        reset();
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <section id="contact-us">
      <Grid xs={12} md={12} order={{ xs: 1, md: 1 }}>
        <Typography
          gutterBottom
          textAlign="center"
          variant="h2"
          sx={{
            fontWeight: 900,
            '& span': {
              textShadow: (theme) => `1px 1px 4px ${theme.palette.primary.main}`,
              color: (theme) => theme.palette.primary.main,
            },
          }}
        >
          Contact <span>US</span>
        </Typography>
      </Grid>

      <Grid
        component={MotionViewport}
        container
        spacing={5}
        justifyContent="center"
        sx={{
          display: 'flex',
          justifyContent: 'center',
          width: '100%',
          marginInline: 'auto',
        }}
      >
        <Grid
          marginTop="2rem"
          marginBottom="5rem"
          xs={12}
          md={10}
          sx={{
            borderRadius: '2rem',
            boxShadow: theme.shadows[24],
          }}
        >
          <Form methods={methods} onSubmit={handleSubmit(onSubmit)}>
            <DialogContent sx={{ padding: '2rem 2rem' }}>
              <Box
                marginTop="1rem"
                rowGap={2}
                columnGap={2}
                display="grid"
                gridTemplateColumns={{
                  xs: 'repeat(1, 1fr)',
                  sm: 'repeat(1, 1fr)',
                  md: 'repeat(2, 1fr)',
                }}
              >
                <Field.Text name="name" label="Name" placeholder="Enter your name" />

                <Field.Text name="email" label="Email" placeholder="Enter your email" />

              </Box>

              <Field.Text name="subject" label="Subject" placeholder="Enter your subject" sx={{ marginTop: '1rem' }} />

              <Field.Text
                sx={{ marginTop: '1rem' }}
                multiline
                rows={4}
                name="message"
                label="Message"
                placeholder="Enter your message"
              />

              <LoadingButton
                color="primary"
                size="large"
                sx={{ minWidth: '10rem', marginTop: '1rem' }}
                type="submit"
                variant="contained"
                loading={isSubmitting || isLoading}
              >
                Submit
              </LoadingButton>
            </DialogContent>
          </Form>
        </Grid>
      </Grid>
    </section>
  );
}
