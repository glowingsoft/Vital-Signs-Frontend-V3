import { Box } from '@mui/material';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { varAlpha } from 'src/theme/styles';

// ----------------------------------------------------------------------

const Particle = ({ x, y, delay }) => (
  <Box
    sx={{
      position: "absolute",
      width: 4,
      height: 4,
      left: x,
      top: y,
      borderRadius: "50%",
      backgroundColor: "primary.main",
      opacity: 0,
      animation: `sparkle 3s ease-in-out ${delay}s infinite`,
      pointerEvents: "none",
    }}
  />
);


export function EmptyChatContent({
  sx,
  imgUrl,
  action,
  filled,
  slotProps,
  description,
  title = 'No data',
  ...other
}) {
  return (
    <Stack
      flexGrow={1}
      alignItems="center"
      justifyContent="center"

      sx={{
        px: 3,
        position: "relative",
        height: 1,
        ...(filled && {
          borderRadius: 2,
          bgcolor: (theme) => varAlpha(theme.vars.palette.grey['500Channel'], 0.04),
          border: (theme) => `dashed 1px ${varAlpha(theme.vars.palette.grey['500Channel'], 0.08)}`,
        }),
        ...sx,
      }}
      {...other}
    >
      {[...Array(8)].map((_, i) => (
        <Particle
          key={i}
          x={`${10 + i * 12}%`}
          y={`${20 + (i % 3) * 25}%`}
          delay={i * 0.4}
        />
      ))}
      {/* Grid pattern overlay */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px, transparent 1px ,transparent 1px)
          `,
          backgroundSize: "40px 40px",
          pointerEvents: "none",
        }}
      />

      {/* Main content */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          zIndex: 1,
          animation: "fadeUp 0.8s ease both",
        }}
      >
        {/* Animated icon */}
        <Box sx={{ position: "relative" }}>
          {[1, 2].map((i) => (
            <Box
              key={i}
              sx={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: "2px solid #7C3AED",
                animation: `pulse-ring 2s ease-out ${i * 0.6}s infinite`,
              }}
            />
          ))}
          <Box
            sx={{
              width: { md: 100, xs: 70 },
              height: { md: 100, xs: 70 },
              borderRadius: "50%",
              background: "linear-gradient(135deg, #7C3AED, #A855F7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 20px 50px rgba(124,58,237,0.35)",
              animation: "bob 3s ease-in-out infinite",
            }}
          >
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
              <path
                d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                fill="white"
                opacity="0.9"
              />
              {[6, 10, 14].map((cx, i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy="12"
                  r="1.5"
                  fill="#7C3AED"
                  style={{
                    animation: `dotDance 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }}
                />
              ))}
            </svg>
          </Box>
        </Box>
      </Box>



      {title && (
        <Typography
          variant="h6"
          component="span"
          sx={{
            mt: 3,
            textAlign: 'center',
            ...slotProps?.title,
            color: 'text.disabled',
          }}
        >
          {title}
        </Typography>
      )}

      {description && (
        <Typography
          variant="caption"
          sx={{
            mt: 1,
            textAlign: 'center',
            color: 'text.disabled',
            ...slotProps?.description,
          }}
        >
          {description}
        </Typography>
      )}

      {action && action}
    </Stack>
  );
}
