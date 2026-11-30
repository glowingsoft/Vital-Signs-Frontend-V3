import { Box, Button, Grid, Tab } from '@mui/material';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { paths } from 'src/routes/paths';

import PatientBasicProfile from './patient-basic-profile/patient-basic-profile';

import { useLocation } from 'react-router';
import { useMockedUser } from 'src/auth/hooks';
import { CustomTabs } from 'src/components/custom-tabs';
import { Iconify } from 'src/components/iconify';
import { useResponsive } from 'src/hooks/use-responsive';
import { useTabs } from 'src/hooks/use-tabs';
import { useRouter } from 'src/routes/hooks';
import { useGetRecordByIdQuery } from 'src/store/Reducer/records-api';
import MedicalConditions from './medical-conditions/medical-conditions';
import PatientAlerts from './patient-alert/patient-alert';
import { PatientAppointmentListView } from './patient-appointment-list/patient-appointment-list';
import PatientDetailCards from './patient-detail-cards/patient-detail-cards';
import EmergencyContacts from './emergency-contacts/emergency-contacts';

const TABs = [
  { value: 'appointment', label: 'Appointment', icon: 'mingcute:card-refund-fill' },
  { value: 'alert', label: 'Health & Safety', icon: 'solar:health-bold-duotone' },
];

const patientDetailView = () => {
  const { value, onChange } = useTabs('appointment');

  const isSmallScreen = useResponsive('down', 'sm');

  const { user } = useMockedUser();

  const router = useRouter();

  const { state } = useLocation();

  const adminPermission = user.permission === 0;

  const { data, isLoading: alertLoading } = useGetRecordByIdQuery(
    { id: state?.patient?._id },
    {
      skip: value !== 'alert',
      refetchOnMountOrArgChange: true,
    }
  );

  return (
    <Box
      sx={{
        px: { xs: 2, md: 6 },
        pb: 5,
        pt: 3,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box>
        <Button onClick={router.back} startIcon={<Iconify icon="eva:arrow-ios-back-fill" width={16} />}>
          Back
        </Button>
      </Box>
      <CustomBreadcrumbs
        heading={state?.patient?.name}
        links={[
          { name: 'Dashboard', href: adminPermission ? paths.adminDashboard.root : paths.dashboard.root },
          { name: 'Patients', href: adminPermission ? paths.adminDashboard.patients.root : paths.dashboard.patients.root },
          { name: state?.patient?.name },
        ]}
        sx={{ mb: { xs: 3, md: 5 }, mt: 1 }}
      />

      {/* Top Profile */}
      <PatientBasicProfile user={state?.patient} />

      {/* Statistic Cards */}
      <PatientDetailCards user={state?.patient} />

      <CustomTabs
        value={value}
        onChange={onChange}
        variant={isSmallScreen ? 'scrollable' : 'fullWidth'}
        scrollButtons={isSmallScreen ? 'auto' : false}
        allowScrollButtonsMobile
        slotProps={{ tab: { px: isSmallScreen ? 2 : 0.5 } }}
        sx={{ maxWidth: '400px', mt: 3, borderRadius: 1, mb: 3 }}
      >
        {TABs.map((tab) => (
          <Tab key={tab.value} value={tab.value} label={tab.label} icon={<Iconify icon={tab.icon} />} />
        ))}
      </CustomTabs>

      {value === 'appointment' && (
        <Grid container>
          <Grid item xs={12} md={12}>
            <PatientAppointmentListView user={state?.patient} />
          </Grid>
        </Grid>
      )}
      {value === 'alert' && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            <EmergencyContacts contactTypes={state?.patient?.contactType} />
          </Grid>
          <Grid item xs={12} md={7}>
            <PatientAlerts data={data} alertLoading={alertLoading} />
          </Grid>
          <Grid item xs={12} md={5}>
            <MedicalConditions alertLoading={alertLoading} medicalCondtions={data?.user?.medicalConditions} />
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default patientDetailView;
