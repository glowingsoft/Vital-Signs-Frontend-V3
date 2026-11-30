import Grid from '@mui/material/Unstable_Grid2';

import { DashboardContent } from 'src/layouts/dashboard';


import { useMockedUser } from 'src/auth/hooks';

import { useTheme } from '@mui/material';
import { useState } from 'react';
import { Image } from 'src/components/image';
import { LoadingScreen } from 'src/components/loading-screen';
import { CONFIG } from 'src/config-global';
import { useGetDashboardQuery } from 'src/store/Reducer/dashboard';
import { CourseWidgetSummary } from '../../course/course-widget-summary';
import { AppAreaInstalled } from '../app-area-installed';
import { AppCurrentDownload } from '../app-current-download';
import { AppWelcome } from '../app-welcome';
import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

// ----------------------------------------------------------------------

export function DoctorAppView() {

  const { user } = useMockedUser();

  const theme = useTheme();

  const router=useRouter();

  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const { data, isLoading } = useGetDashboardQuery({ year: currentYear },
    { refetchOnMountOrArgChange: true });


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
                description="This dashboard provides a real-time overview of your patients, scheduled appointments, medical records, and daily activities—helping you deliver better care with confidence."
                img={<Image src="/assets/medical-research-bro.png" />}

              />
            </Grid>

            <Grid xs={12} md={4}>
              <CourseWidgetSummary
                title="Patients"
                total={data?.patients || 0}
                color="success"
                icon={`${CONFIG.site.basePath}/assets/icons/navbar/ic-users.svg`}
                sx={{ cursor: 'pointer' }}
                onClick={()=>router.push(paths.dashboard.patients.root)}
              />
            
            </Grid>
            <Grid xs={12} md={4}>
              <CourseWidgetSummary
                title="Appointments"
                total={data?.appointments?.total || 0}
                color="success"
                icon={`${CONFIG.site.basePath}/assets/icons/navbar/ic-appointment.svg`}
                sx={{ cursor: 'pointer' }}
                onClick={()=>router.push(paths.dashboard.appointments.root)}
              />
            
            </Grid>

            <Grid xs={12} md={4}>
              <CourseWidgetSummary
                title="Unread Message"
                total={data?.unReadMessages || 0}
                color="warning"
                icon={`${CONFIG.site.basePath}/assets/icons/navbar/ic-chat.svg`}
                sx={{ cursor: 'pointer' }}
                onClick={()=>router.push(paths.dashboard.chat)}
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
