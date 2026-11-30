import IconButton from '@mui/material/IconButton';
import { useColorScheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings/context';

// ----------------------------------------------------------------------

export function ThemeModeButton({ sx, ...other }) {
  const settings = useSettingsContext();

  const { mode, setMode } = useColorScheme();

  const isDark = (mode ?? settings.colorScheme) === 'dark';

  const handleToggle = () => {
    const next = isDark ? 'light' : 'dark';

    settings.onUpdateField('colorScheme', next);
    setMode(next);
  };

  return (
    <IconButton
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={handleToggle}
      sx={{ p: 0, width: 40, height: 40, ...sx }}
      {...other}
    >
      <Iconify icon={isDark ? 'solar:sun-bold-duotone' : 'solar:moon-bold-duotone'} width={24} />
    </IconButton>
  );
}
