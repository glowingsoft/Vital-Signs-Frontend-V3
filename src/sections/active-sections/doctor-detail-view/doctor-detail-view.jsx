import { Box, Button, Grid, Tab } from '@mui/material';
import { useLocation } from 'react-router';
import { useMockedUser } from 'src/auth/hooks';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { CustomTabs } from 'src/components/custom-tabs';
import { Iconify } from 'src/components/iconify';
import { LoadingScreen } from 'src/components/loading-screen';
import { useResponsive } from 'src/hooks/use-responsive';
import { useTabs } from 'src/hooks/use-tabs';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { useGetReviewByDoctorIdQuery } from 'src/store/Reducer/doctor-api';
import DoctorAboutDetail from './doctor-about-detail/doctor-about-detail';
import { DoctorAppointmentList } from './doctor-appointment-list/doctor-appointment-list';
import DoctorBasicProfile from './doctor-basic-profile/doctor-basic-profile';
import DoctorDetailCards from './doctor-detail-cards/doctor-detail-cards';
import DoctorInformation from './doctor-information/doctor-information';
import DoctorReview from './doctor-review/doctor-review';

const TABs = [
    { value: "general", label: "General", icon: "icon-park-solid:transaction" },
    { value: "appointment", label: "Appointment", icon: "mingcute:card-refund-fill" },
]
const DoctorDetailView = () => {

    const { value, onChange } = useTabs("general");

    const isSmallScreen = useResponsive('down', 'sm');

    const { user } = useMockedUser();

    const router = useRouter();

    const { state: doctor } = useLocation();

    const adminPermission = user.permission === 0;

    const { data: reviews, isLoading } = useGetReviewByDoctorIdQuery({
        id: doctor?.user?.user?._id,
        pageno: 1
    },
        { skip: !doctor?.user?.user?._id })


    return (
        <>
            {isLoading ?
                <LoadingScreen />
                :
                <Box sx={{ px: { xs: 2, md: 6 }, pb: 5, pt: 3, display: 'flex', flexDirection: 'column' }}>

                    <Box >
                        <Button varaint="outlined" onClick={router.back} startIcon={<Iconify icon="eva:arrow-ios-back-fill" width={16} />}>Back</Button>
                    </Box>

                    <CustomBreadcrumbs
                        heading={doctor?.user?.user?.name || "Doctor Name"}
                        links={[
                            { name: 'Dashboard', href: adminPermission ? paths.adminDashboard.root : paths.dashboard.root },
                            { name: 'Doctor', href: adminPermission ? paths.adminDashboard.doctor.root : paths.dashboard.doctor.root },
                            { name: doctor?.user?.user?.name || "Doctor Name" },

                        ]}
                        sx={{ mb: { xs: 3, md: 5 }, mt: 1 }}

                    />
                    <DoctorBasicProfile doctor={doctor} />

                    <DoctorDetailCards doctor={doctor?.user} />

                    <CustomTabs
                        value={value}
                        onChange={onChange}
                        variant={isSmallScreen ? "scrollable" : "fullWidth"}
                        scrollButtons={isSmallScreen ? "auto" : false}
                        allowScrollButtonsMobile
                        slotProps={{ tab: { px: isSmallScreen ? 2 : 0 } }}
                        sx={{ maxWidth: "400px", mt: 3, borderRadius: 1 }}
                    >
                        {TABs.map((tab) => (
                            <Tab key={tab.value} value={tab.value} label={tab.label} icon={<Iconify icon={tab.icon} />} />
                        ))}
                    </CustomTabs>

                    <Grid container spacing={2} sx={{ mt: 1 }}>

                        {value === "general" &&

                            <>
                                <Grid item xs={12} md={8}>

                                    <DoctorAboutDetail about={doctor?.user?.about} />
                                    <DoctorReview reviews={reviews?.data} />

                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <DoctorInformation doctor={doctor?.user} />
                                </Grid>

                            </>
                        }
                        {
                            value === "appointment" &&

                            <Grid item xs={12} md={12}>
                                <DoctorAppointmentList doctorId={doctor?.user?.user?._id} />
                            </Grid>
                        }
                    </Grid>
                </Box>
            }
        </>)
}

export default DoctorDetailView