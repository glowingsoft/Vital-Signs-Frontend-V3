import PropTypes from 'prop-types';

import { Avatar } from '@mui/material';

// ----------------------------------------------------------------------

/**
 * Avatar that falls back to the first letter of the name on a coloured
 * background when there is no real image (missing, or the backend's "noimage" placeholder).
 */
export default function SupervisorAvatar({ name, src, sx, ...other }) {
  const hasImage = !!src && !/noimage/i.test(src);

  return (
    <Avatar
      alt={name || ''}
      src={hasImage ? src : undefined}
      sx={{
        ...(!hasImage && { bgcolor: 'primary.main', color: 'primary.contrastText' }),
        ...sx,
      }}
      {...other}
    >
      {!hasImage && name ? name.trim().charAt(0).toUpperCase() : null}
    </Avatar>
  );
}

SupervisorAvatar.propTypes = {
  name: PropTypes.string,
  src: PropTypes.string,
  sx: PropTypes.object,
};
