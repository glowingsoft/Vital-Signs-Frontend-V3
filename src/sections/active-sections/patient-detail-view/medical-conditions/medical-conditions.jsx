import { Box, Card, CardContent, CardHeader, Divider, Stack, Typography } from '@mui/material';
import { ChartLoading } from 'src/components/chart';
import { Label } from 'src/components/label';



const MedicalConditions = ({ medicalCondtions, alertLoading }) => {

    const medicalConditions = [
        { id: 1, name: 'Hypertension', active: medicalCondtions?.hypertension || false },
        { id: 2, name: 'Diabetes', active: medicalCondtions?.diabetes || false },
        { id: 3, name: 'Heart Condition', active: medicalCondtions?.heartCondition || false },
        { id: 4, name: 'Arrhythmia', active: medicalCondtions?.arrhythmia || false },
        { id: 5, name: 'High Cholesterol', active: medicalCondtions?.highCholesterol || false },
        { id: 6, name: 'Obesity', active: medicalCondtions?.obesity || false },
    ];

    const renderMedicalCondtitionsLoading = (
        <Card>
            <CardContent sx={{ position: "relative", height: "500px" }}>
                <ChartLoading sx={{ borderRadius: "8px" }} />
            </CardContent>
        </Card>
    )

    if (alertLoading) return renderMedicalCondtitionsLoading

    return (
        <Card>
            <CardHeader title="Medical Conditions" />
            <CardContent>
                {medicalConditions.map((condition, index) => (
                    <>
                        <DoctorInformationItem name={condition.name} value={condition.active} />
                        {index < medicalConditions.length - 1 && <Divider sx={{ my: 1, borderStyle: "dashed" }} />}
                    </>
                ))}

            </CardContent>

        </Card>
    )
}

export default MedicalConditions



const DoctorInformationItem = ({ name, value }) => {

    return (
        <Stack spacing={1} sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.paper' }
        }>
            <Stack direction="row" justifyContent="space-between" alignItems="center">

                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>

                    <Box
                        sx={{
                            width: 7,
                            height: 7,
                            borderRadius: "50%",
                            backgroundColor: "text.primary",
                            flexShrink: 0
                        }}
                    />

                    <Typography variant="body2" >
                        {name}
                    </Typography>

                </Box>
                <Label color={value ? 'success' : 'error'}>{value ? 'Active' : 'Inactive'}</Label>

            </Stack>
        </Stack >
    )

}