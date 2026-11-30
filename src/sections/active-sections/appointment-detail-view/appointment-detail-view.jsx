import {
    Box,
    Button,
    Grid
} from '@mui/material';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { useMockedUser } from 'src/auth/hooks';
import { paths } from 'src/routes/paths';
import AppointmentDetails from './appointment-details/appointment-details';
import AppointmentInformation from './appointment-information/appointment-information';
import PatientDoctorInformation from './patient-doctor-information/patient-doctor-information';
import { Iconify } from 'src/components/iconify';
import { useParams, useRouter } from 'src/routes/hooks';
import { useGetAppointmentByIdQuery } from 'src/store/Reducer/appointment-api';
import { LoadingScreen } from 'src/components/loading-screen';

export default function AppointmentDetailsView() {

    const { user } = useMockedUser();

    const router = useRouter();

    const { id } = useParams();

    const adminPermission = user.permission === 0;

    const { data, isLoading } = useGetAppointmentByIdQuery({ id }, {
        skip: !id
    })
    return (
        <>
            {isLoading ?
                <LoadingScreen />
                :

                <Box
                    sx={{
                        px: { xs: 2, md: 6 },
                        pb: 5,
                        pt: 3,
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >

                    <Box >
                        <Button varaint="outlined" onClick={router.back} startIcon={<Iconify icon="eva:arrow-ios-back-fill" width={16} />}>Back</Button>
                    </Box>

                    <CustomBreadcrumbs
                        heading="Appointment Details"
                        links={[
                            { name: 'Dashboard', href: adminPermission ? paths.adminDashboard.root : paths.dashboard.root },
                            { name: 'Appointments', href: adminPermission ? paths.adminDashboard.appointments.root : paths.dashboard.appointments.root },
                            { name: data?.appointmentId || 'Appointment Details' }]}
                        sx={{ mb: 3, mt: 1 }} />

                    <AppointmentInformation data={data} />

                    <Grid container spacing={3}>

                        <PatientDoctorInformation notes={data?.notes} patient={data?.user} doctor={data?.doctor} review={data?.review} />

                        <AppointmentDetails data={data} reason={data?.cancelled?.reason} />
                    </Grid>
                </Box >
            }
        </>
    );
}