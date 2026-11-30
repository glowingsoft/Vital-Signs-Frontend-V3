import { useTheme } from '@emotion/react';
import { CircularProgress } from '@mui/material';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import { m } from 'framer-motion';
import { MotionViewport, varFade } from 'src/components/animate';
import { CONFIG } from 'src/config-global';
import { useGetAdminLegalQuery } from 'src/store/Reducer/adminSetting';

export default function HomeWelcome() {

  const theme = useTheme();

 const { data ,isLoading} = useGetAdminLegalQuery({ type: "about" });

  return (
    <section id="about-us">
      <Box
        component={MotionViewport}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          margin: {
            lg: '5% 0',
          },
        }}
      >
        <Grid
          container
          sx={{
            margin: {
              xs: '10% 0',
              lg: '0% 0',
            },
            display: 'flex',
            justifyContent: 'center',
          }}
          spacing={3}
        >
          <Grid marginBottom={5} xs={12} md={12} order={{ xs: 1, md: 1 }}>
            <m.span variants={varFade().inUp}>
              <Typography gutterBottom variant="h2" fontWeight={800} textAlign={'center'}
                sx={{
                  "& span": {
                    textShadow: '1px 1px 5px rgba(0, 0, 0, 0.2)',
                    fontWeight: 800,
                    background: `linear-gradient(to bottom, ${theme.palette.primary.light}, ${theme.palette.primary.main})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    whiteSpace: 'nowrap'
                  },
                }}
              >
                Welcome to{' '}
                <span>Vital Signs</span>
              </Typography>

              <Typography gutterBottom variant="h6" fontWeight={400} textAlign={'center'}>
                Keep every patient record, vital reading, and health insight organized, accessible, and up to date anytime.
              </Typography>
            </m.span>
          </Grid>

          <Grid
            xs={11}
            md={5}
            lg={5}
            order={{ xs: 1, md: 1 }}
            display={'grid'}
            justifyContent={'center'}
            alignItems={'center'}
            sx={{}}
          >
            <m.span variants={varFade().inUp}>
              <Typography gutterBottom variant="h2" fontWeight={800}>
                About Us
              </Typography>

              {isLoading ? (
                <>
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <CircularProgress />
                  </Box>
                </>
              ) : (
                <Typography
                  sx={{
                    color: theme.palette.mode === 'light' ? 'text.secondary' : 'common.white',
                  }}
                  component="div" // important: so Typography can accept HTML
                  dangerouslySetInnerHTML={{ __html: data?.about || 'About us Yoroi' }}
                />
              )}

            </m.span>
          </Grid>

          <Grid mt={8} xs={12} md={5} lg={5} order={{ xs: 2, md: 2 }} sx={{}}>
            <m.span variants={varFade().inUp}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: {
                    md: 'flex-start',
                    xs: 'center',
                  },
                  alignItems: 'center',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <img
                    src={`${CONFIG.site.basePath}/assets/images/landing/home-about.jpg`}
                    alt="Phone"
                    style={{
                      width: '40rem',
                      height: 'auto',
                      objectFit: 'contain',
                      borderRadius: '2rem',
                    }}
                  />
                </Box>
              </Box>
            </m.span>
          </Grid>
        </Grid>
      </Box>
    </section>
  );
}

