import { useScroll } from 'framer-motion';
// @mui
import Box from '@mui/material/Box';
// components
import { ScrollProgress, useScrollProgress } from 'src/components/animate';
import HomeFaq from '../home-faq';
import HomeContact from '../home-contact';
import Hero from '../hero';
import HomeWelcome from '../home-welcome';


export function HomeView() {

  const pageProgress = useScrollProgress();

  return (
    <>
      <ScrollProgress
        variant="linear"
        progress={pageProgress.scrollYProgress}
        sx={{ position: 'fixed' }}
      />
      <Hero />
      <Box
        sx={{
          overflow: 'hidden',
          position: 'relative',
          bgcolor: 'background.default',
        }}
      >
        <HomeWelcome />
        <HomeFaq />
        <HomeContact />
      </Box>
    </>
  );
}
