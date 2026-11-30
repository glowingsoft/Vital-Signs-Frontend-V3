import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';

import { m } from 'framer-motion';
import { MotionViewport, varFade } from 'src/components/animate';
import { Image } from 'src/components/image';
import { CONFIG } from 'src/config-global';
import DownloadButtons from './download-buttons';

export default function Hero() {
  return (
    <Box id="home-hero"
      component={MotionViewport}
      sx={{
        display: 'flex',
        height: {
          lg: '100vh',
        },
        justifyContent: 'center',
        alignItems: 'center',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <Grid
        container
        sx={{
          margin: {
            lg: '5% 0',
            md: '5% 0',
            sm: '15% 0',
            xs: '30% 0',
          },
        }}
        alignItems="center"
        justifyContent={'center'}
      >
        <Grid xs={11} md={5} lg={5} order={{ xs: 1, md: 1 }}>
          <m.span variants={varFade().inUp}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'start',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <Typography
                gutterBottom
                variant="h1"
                fontWeight={900}
                sx={{
                  "& span": {
                    textShadow: '1px 1px 5px rgba(0, 0, 0, 0.2)',
                    fontWeight: 800,
                    background: (theme) => `linear-gradient(to bottom, ${theme.palette.primary.light}, ${theme.palette.primary.main})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    whiteSpace: 'nowrap',
                  }
                }}
              >
                <span >Vital Signs</span>
              </Typography>
            </Box>

            <Typography
              gutterBottom
              variant="h3"
              fontWeight={900}
              sx={{
                textShadow: '1px 1px 5px rgba(0, 0, 0, 0.2)',
                fontWeight: 800,
              }}
            >
              Experience Smart Healthcare — Monitor What Matters Most
            </Typography>

            <Typography
              gutterBottom
              variant="h6"
              fontWeight={800}
              pr={5}
              sx={{
                textShadow: '1px 1px 5px rgba(0, 0, 0, 0.2)',
                maxWidth: '40rem',
                fontWeight: 200,
              }}
            >
              Monitor patient vitals, track health trends, and stay in control—everything managed from one powerful dashboard.
            </Typography>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'start',
                alignItems: 'center',
                columnGap: '10px',
                rowGap: '10px',
                marginTop: '2rem',
                flexDirection: {
                  lg: 'row',
                  md: 'row',
                  sm: 'row',
                  xs: 'column',
                },
              }}
            >
              <DownloadButtons
                image={`${CONFIG.site.basePath}/assets/icons/app/apple.svg`}
                title="App Store"
                description="Download on"
                backgrounColor="primary.main"
                color="#FFFFFF"
              // height="4rem"
              />
              <DownloadButtons
                image={`${CONFIG.site.basePath}/assets/icons/app/playstore.svg`}
                title="Play Store"
                description="Get it on"
                backgrounColor="primary.main"
                color="#FFFFFF"
              // height="4rem"
              />
            </Box>
          </m.span>
        </Grid>

        <Grid xs={11} sm={8} md={5} lg={5} order={{ xs: 2, md: 2 }}>
          <m.span variants={varFade().inUp}>
            <Box
              sx={{
                marginLeft: { lg: '100px', md: '0' },
                width: { lg: '66%', md: '80%', sm: '80%', xs: '100%' },
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'flex-end',
                marginTop: { md: -10, xs: 4 }
              }}
            >
              <Image
                src={`${CONFIG.site.basePath}/assets/images/landing/hero-image.png`}
                alt="Phone"
                style={{
                  width: '100%',
                  height: 'auto',
                  maxWidth: '600px',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </m.span>
        </Grid>
      </Grid>
    </Box>
  );
}
