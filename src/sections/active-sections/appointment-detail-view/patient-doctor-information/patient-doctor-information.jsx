import { Avatar, Box, Card, CardContent, Grid, Rating, Stack, Typography } from '@mui/material'
import { Iconify } from 'src/components/iconify'
import { Label } from 'src/components/label'

const PatientDoctorInformation = ({ patient, doctor, notes, review }) => {

    const renderPatient = (
        <Card>
            <CardContent>
                <Typography variant="h6" fontWeight="semibold" sx={{ mb: 3 }}>
                    Patient Information
                </Typography>
                <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar
                        sx={{
                            width: 64,
                            height: 64,
                            bgcolor: 'primary.lighter',
                            color: 'primary.main',
                            fontSize: 20,
                            fontWeight: 'bold'
                        }}
                        src={patient?.image}
                    >
                        {patient?.name?.split(' ')?.map((n) => n[0]).join('').toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle1" fontWeight="semibold">
                            {patient?.name}
                        </Typography>
                        <Stack direction="row" spacing={3} sx={{ mt: 1 }}>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                                <Iconify icon="eva:email-fill" sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography variant="body2" color="text.secondary">
                                    {patient?.email}
                                </Typography>
                            </Stack>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                                <Iconify icon="iconoir:phone-solid" sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography variant="body2" color="text.secondary">
                                    {patient?.phone}
                                </Typography>
                            </Stack>
                        </Stack>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    )

    const renderDoctor = (

        <Card>
            <CardContent>
                <Typography variant="h6" fontWeight="semibold" sx={{ mb: 3 }}>
                    Doctor Information
                </Typography>
                <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar
                        sx={{
                            width: 64,
                            height: 64,
                        }}
                        src={doctor?.user?.image}
                        onError={(e) => {
                            e.target.src = "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg";
                        }}
                    >
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                            <Typography variant="subtitle1" fontWeight="semibold">
                                {doctor?.user?.name}
                            </Typography>

                            {doctor?.specialties?.length > 0 ? doctor?.specialties?.map((specialty) => <Label sx={{ my: 0.3 }} color="primary" key={specialty._id}>{specialty?.title}</Label>) : 'N/A'}
                        </Stack>
                        <Stack direction="row" spacing={3} sx={{ mb: 1 }}>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                                <Iconify icon="eva:email-fill" sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography variant="body2" color="text.secondary">
                                    {doctor?.user?.email}
                                </Typography>
                            </Stack>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                                <Iconify icon="iconoir:phone-solid" sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography variant="body2" color="text.secondary">
                                    {doctor?.user?.phone}
                                </Typography>
                            </Stack>
                        </Stack>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Typography variant="body2" color="text.secondary">
                                {doctor?.experience}
                            </Typography>
                            {/* <Stack direction="row" spacing={0.5} alignItems="center">
                                <Typography variant="body2" color="text.secondary">
                                    Rating:
                                </Typography>
                                <Rating value={appointment.doctor.rating} readOnly size="small" />
                            </Stack> */}
                        </Stack>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    )

    const renderReasonForVisit = (
        <Card>
            <CardContent>
                <Typography variant="h6" fontWeight="semibold" sx={{ mb: 2 }}>
                    Reason for Visit
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {notes ? notes : "No additional notes provided for this appointment."}
                </Typography>
            </CardContent>
        </Card>
    )

    const renderPatientReview = (
        <Card>
            <CardContent>
                <Typography variant="h6" fontWeight="semibold" sx={{ mb: 2 }}>
                    Patient Review
                </Typography>
                {review ? (
                    <Stack direction="row" spacing={1} alignItems="start" display={"flex"} flexDirection={"column"}>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                                Rating:
                            </Typography>
                            <Rating value={review?.rating} readOnly precision={0.5} />
                            <Typography variant="body2" color="text.secondary">
                                ({review?.rating}/5.0)
                            </Typography>
                        </Box>

                        <Typography variant="body2">{review?.review}</Typography>
                    </Stack>
                ) :
                    <Typography variant="body2" >
                        No review provided by the patient for this appointment.
                    </Typography>
                }
            </CardContent>
        </Card>
    )
    return (
        <Grid item xs={12} md={8}>

            <Stack spacing={3}>

                {renderPatient}

                {renderDoctor}

                {renderReasonForVisit}

                {renderPatientReview}

            </Stack>
        </Grid>
    )
}

export default PatientDoctorInformation