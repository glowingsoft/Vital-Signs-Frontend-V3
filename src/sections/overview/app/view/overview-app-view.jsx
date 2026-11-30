import { useTheme } from '@mui/material/styles';
import Grid from '@mui/material/Unstable_Grid2';

import { SeoIllustration } from 'src/assets/illustrations';
import { DashboardContent } from 'src/layouts/dashboard';


import { useMockedUser } from 'src/auth/hooks';

import BookingWidgetSummary from '../../booking/booking-widget-summary';
import { AppAreaInstalled } from '../app-area-installed';
import { AppCurrentDownload } from '../app-current-download';
import { AppWelcome } from '../app-welcome';
import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { useGetDashboardQuery } from 'src/store/Reducer/dashboard';
import { LoadingScreen } from 'src/components/loading-screen';
import { useState } from 'react';
import { CONFIG } from 'src/config-global';
import { CourseWidgetSummary } from '../../course/course-widget-summary';

// ----------------------------------------------------------------------

export function OverviewAppView() {

  const theme = useTheme();

  const { user } = useMockedUser();

  const router = useRouter();

  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const { data, isLoading } = useGetDashboardQuery({
    year: currentYear,
  },
    {
      refetchOnMountOrArgChange: true,
    });

  return (
    <>
      {isLoading ?
        <LoadingScreen />
        :
        <DashboardContent maxWidth="xl">
          <Grid container spacing={3}>
            <Grid xs={12} md={12}>
              <AppWelcome
                title={`Welcome back 👋 \n ${user?.name}`}
                description="The Admin Dashboard provides complete control over the Vital Signs Doctor Portal. Administrators can manage doctors, patients, vital sign records."
                img={<SeoIllustration hideBackground />}

              />
            </Grid>


            <Grid xs={12} md={4}>

              <CourseWidgetSummary
                title="Contact Requests"
                total={data?.support || 0}
                color="success"
                icon={`${CONFIG.site.basePath}/assets/icons/navbar/ic-support.svg`}
                sx={{ cursor: 'pointer' }}
                onClick={() => router.push(paths.adminDashboard.requests.support)}
              />
            </Grid>

            <Grid xs={12} md={4}>

              <CourseWidgetSummary
                title="Patients"
                total={data?.patients || 0}
                color="success"
                icon={`${CONFIG.site.basePath}/assets/icons/navbar/ic-users.svg`}
                sx={{ cursor: 'pointer' }}
                onClick={() => router.push(paths.adminDashboard.patients.root)}
              />
            </Grid>

            <Grid xs={12} md={4}>
              <CourseWidgetSummary
                title="Doctors"
                total={data?.doctors || 0}
                color="success"
                icon={`${CONFIG.site.basePath}/assets/icons/navbar/ic-doctors.svg`}
                sx={{ cursor: 'pointer' }}
                onClick={() => router.push(paths.adminDashboard.doctor.root)}
              />

            </Grid>

            <Grid xs={12} md={6} lg={4}>
              <AppCurrentDownload
                title="Appointments"
                chart={{
                  colors: [
                    theme.palette.warning.main,   // Pending
                    theme.palette.primary.main,   // Confirmed
                    theme.palette.error.main,     // Cancelled
                    theme.palette.success.main,   // Completed
                    theme.palette.info.main,      // Expired
                  ],
                  series: [
                    { label: 'Pending', value: data?.appointments?.pending || 0 },
                    { label: 'Confirmed', value: data?.appointments?.confirmed || 0 },
                    { label: 'Cancelled', value: data?.appointments?.cancelled || 0 },
                    { label: 'Completed', value: data?.appointments?.completed || 0 },
                    { label: 'Expired', value: data?.appointments?.expired || 0 },
                  ],
                }}
              />
            </Grid>

            <Grid xs={12} md={6} lg={8}>
              <AppAreaInstalled
                title="Patient Appointments"
                // subheader="(+18%) compared to last month"
                currentYear={currentYear}
                onYearChange={(year) => setCurrentYear(year)}
                chart={{
                  categories: [
                    'Jan',
                    'Feb',
                    'Mar',
                    'Apr',
                    'May',
                    'Jun',
                    'Jul',
                    'Aug',
                    'Sep',
                    'Oct',
                    'Nov',
                    'Dec',
                  ],
                  series: [
                    {
                      name: 'Confirmed',
                      data: [
                        {
                          name: 'Appointments',
                          data: data?.graphData?.map((item) => item?.confirmed) || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                        },
                      ],
                    },
                    {
                      name: 'Completed',
                      data: [
                        {
                          name: 'Appointments',
                          data: data?.graphData?.map((item) => item?.completed) || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                        },
                      ],
                    },
                    {
                      name: 'Pending',
                      data: [
                        {
                          name: 'Appointments',
                          data: data?.graphData?.map((item) => item?.pending) || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                        },
                      ],
                    },
                    {
                      name: 'Cancelled',
                      data: [
                        {
                          name: 'Appointments',
                          data: data?.graphData?.map((item) => item?.cancelled) || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                        },
                      ],
                    },
                    {
                      name: 'Expired',
                      data: [
                        {
                          name: 'Appointments',
                          data: data?.graphData?.map((item) => item?.expired) || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                        },
                      ],
                    },
                  ],
                }}
              />

            </Grid>

          </Grid>
        </DashboardContent>
      }
    </>
  );
}
