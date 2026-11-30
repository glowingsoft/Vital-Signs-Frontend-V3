import { Card, CardContent, CardHeader, Divider, Stack, Typography } from '@mui/material';
import { fDate } from 'src/utils/format-time';


const DoctorInformation = ({ doctor }) => {
    return (
        <Card>
            <CardHeader title="Information" />
            <CardContent>

                <DoctorInformationItem name="Sr#" value={doctor?.user?._id.slice(0, 3)} />

                <Divider sx={{ my: 1, borderStyle: "dashed" }} />

                <DoctorInformationItem name="Gender" value={doctor?.user?.gender?.charAt(0)?.toUpperCase() + doctor?.user?.gender.slice(1) || "N/A"} />

                <Divider sx={{ my: 1, borderStyle: "dashed" }} />

                <DoctorInformationItem name="Created On" value={doctor.createdAt ? fDate(doctor.createdAt) : "--"} />

                <Divider sx={{ my: 1, borderStyle: "dashed" }} />

                <DoctorInformationItem name="Updated On" value={doctor.updatedAt ? fDate(doctor.updatedAt) : "--"} />

            </CardContent>

        </Card>
    )
}

export default DoctorInformation



const DoctorInformationItem = ({ name, value }) => {

    return (
        <Stack spacing={1} sx={{ p: 2, borderRadius: 2, bgcolor: 'background.paper' }
        }>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" >
                    {name}
                </Typography>
                <Typography variant="subtitle1" >
                    {value}
                </Typography>
            </Stack>
        </Stack >
    )

}