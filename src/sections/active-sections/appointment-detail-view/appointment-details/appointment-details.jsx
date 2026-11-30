import { Card, CardContent, Divider, Grid, Stack, Typography } from '@mui/material'
import { Label } from 'src/components/label'
import { fDate, formatTimeWithAmPm, getSlotFromDateTime } from 'src/utils/format-time'

const AppointmentDetails = ({ data, reason }) => {

    return (
        <Grid item xs={12} md={4} >
            <Stack spacing={3}>
                <Card>
                    <CardContent>
                        <Typography variant="h6" fontWeight="semibold" sx={{ mb: 2 }}>
                            Details
                        </Typography>
                        <Stack spacing={2} divider={<Divider />}>

                            <AppointmentDetailItem title="SRM" value={data?.appointmentId} />

                            <AppointmentDetailItem title="Slot" value={getSlotFromDateTime(fDate(data?.date), formatTimeWithAmPm(data?.startTime))} />

                            <AppointmentDetailItem title="Duration"
                                value={`${data?.duration} ${data?.unit?.charAt(0).toUpperCase() + data?.unit?.slice(1)}`} />

                            <AppointmentDetailItem title="Status" value={<Label
                                color={
                                    (data?.status === 'confirmed' && "success") ||
                                    (data?.status === 'completed' && "primary") ||
                                    (data?.status === 'pending' && 'warning') ||
                                    (data?.status === 'expired' && 'default') ||
                                    'error'
                                }
                            >{data?.status}</Label>} />

                            <AppointmentDetailItem title="Initiated On" value={data?.createdAt ? fDate(data?.createdAt) : "--"} />

                            <AppointmentDetailItem title="Updated At" value={data?.updatedAt ? fDate(data?.updatedAt) : "--"} />

                        </Stack>
                    </CardContent>
                </Card>

            </Stack>

            {reason && <Card sx={{ mt: 3 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight="semibold" sx={{ mb: 2 }}>
                        Reason for cancelled appointment
                    </Typography>
                    <Typography variant="body2" >
                        {reason}
                    </Typography>
                </CardContent>
            </Card>}
        </Grid >
    )
}

export default AppointmentDetails

function AppointmentDetailItem({ title, value }) {
    return (
        <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="body2" color="text.secondary">
                {title}
            </Typography>
            <Typography variant="body2" fontWeight="medium">
                {value}
            </Typography>
        </Stack>
    )
}