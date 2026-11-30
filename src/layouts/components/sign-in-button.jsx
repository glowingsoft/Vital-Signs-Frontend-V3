import PropTypes from 'prop-types';
// @mui
import Button from '@mui/material/Button';
// routes
import { RouterLink } from 'src/routes/components';
// config
import { CONFIG } from 'src/config-global';
import { Box } from '@mui/material';
import { useMockedUser } from 'src/auth/hooks';
import { useResponsive } from 'src/hooks/use-responsive';
import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

export function LoginButton({ sx }) {

  const { user } = useMockedUser();

  const isMd = useResponsive("up", "md");

  const isAdmin = user?.permission === 0;

  return (
    <>
      {isMd ? user ? (
        <Button component={RouterLink} href={isAdmin ? paths.adminDashboard.root : paths.dashboard.root} variant="contained" color="primary" sx={{ mr: 1, ...sx }}>
          Dashboard
        </Button>
      ) : (
        <Button component={RouterLink} href={'/login'} variant="outlined" sx={{ mr: 1, ...sx }}>
          Login
        </Button>
      ) :
        <Box sx={{ width: '100%', textAlign: 'center', mt: 2, px: 2 }}>
          {user ? (
            <Button component={RouterLink} href={isAdmin ? paths.adminDashboard.root : paths.dashboard.root} variant="contained" color="primary" sx={{ width: 1, mr: 1, ...sx }}>
              Dashboard
            </Button>
          ) : (
            <Button component={RouterLink} href={'/login'} variant="outlined" sx={{ width: 1, mr: 1, ...sx }}>
              Login
            </Button>
          )}
        </Box>

      }
    </>
  );
}

LoginButton.propTypes = {
  sx: PropTypes.object,
};

