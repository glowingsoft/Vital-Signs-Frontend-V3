import { Box, Stack, Typography } from "@mui/material";
import { Iconify } from "src/components/iconify";
import { Label } from "src/components/label";

const MEDICAL_CONDITIONS = [
  { id: 1, name: 'Hypertension', active: true },
  { id: 2, name: 'Diabetes', active: false },
  { id: 3, name: 'Heart Condition', active: true },
  { id: 4, name: 'Arrhythmia', active: false },
  { id: 5, name: 'High Cholesterol', active: true },
  { id: 6, name: 'Obesity', active: false },
]

const MedicalConditionsInline = ({ conditions = MEDICAL_CONDITIONS }) => (
  <Box>

    <Box
      display="grid"
      gridTemplateColumns="repeat(1, 1fr)"
      gap={1}
    >
      {conditions.map((condition) => (
        <Stack
          key={condition.id}
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{
            px: 1.5,
            py: 0.5,
            borderRadius: 1.5,
          }}
        >
          <Typography variant="subtitle2"  sx={{ flex: 1, mr: 1 }}>
            {condition.name}
          </Typography>

          <Label
            variant="soft"
            color={condition.active ? 'success' : 'error'}
          >
            {condition.active ? 'Active' : 'Inactive'}
          </Label>
        </Stack>
      ))}
    </Box>
  </Box>
)

export default MedicalConditionsInline;