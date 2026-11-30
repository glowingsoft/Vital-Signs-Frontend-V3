import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';

import { CONFIG } from 'src/config-global';
import { DashboardLayout } from 'src/layouts/dashboard';

import { LoadingScreen } from 'src/components/loading-screen';

import ProtectedRoute from 'src/auth/guard/custom-auth-guard';

// ----------------------------------------------------------------------

// Overview
const IndexPage = lazy(() => import('src/pages/dashboard/index'));

//users
const PatientsPage = lazy(() => import('src/pages/dashboard/active-routes/patients/list'));
const PatientDetailPage = lazy(() => import('src/pages/dashboard/active-routes/patients/detail'));

//appointments
const AppointmentsPage = lazy(() => import('src/pages/dashboard/active-routes/appointments/list'));
const AppointmentDetailPage = lazy(() => import('src/pages/dashboard/active-routes/appointments/detail'));

//transcription
const TranscriptionPage = lazy(() => import('src/pages/dashboard/active-routes/transcription/list'));
const TranscriptionDetailPage = lazy(() => import('src/pages/dashboard/active-routes/transcription/detail'));

//records
const RecordsPage = lazy(() => import('src/pages/dashboard/active-routes/records/list'));
const RecordDetailPage = lazy(() => import('src/pages/dashboard/active-routes/records/detail'));

//account
const UserAccountPage = lazy(() => import('src/pages/dashboard/user/account'));

//chat
const ChatPage = lazy(() => import('src/pages/dashboard/chat'));


// ----------------------------------------------------------------------

const layoutContent = (
  <DashboardLayout>
    <Suspense fallback={<LoadingScreen />}>
      <Outlet />
    </Suspense>
  </DashboardLayout>
);

export const dashboardRoutes = [
  {
    path: 'doctor',
    // element: CONFIG.auth.skip ? <>{layoutContent}</> : <>{layoutContent}</>,
    element: CONFIG.auth.skip ? <>{layoutContent}</> : <ProtectedRoute requiredPermission={[2]}>{layoutContent}</ProtectedRoute>,
    children: [
      { element: <IndexPage />, index: true },
      {
        path: "records", children: [
          { element: <RecordsPage />, index: true },
          { path: ":id/", element: <RecordDetailPage /> },
        ]
      },
      {
        path: "patients", children: [
          { element: <PatientsPage />, index: true },
          { path: ':id', element: <PatientDetailPage /> }
        ]
      },
      {
        path: "transcriptions", children: [
          { element: <TranscriptionPage />, index: true },
          { path: ':id', element: <TranscriptionDetailPage /> }
        ]
      },

      {
        path: "appointments", children: [
          { element: <AppointmentsPage />, index: true },
          { path: ':id', element: <AppointmentDetailPage /> }
        ]
      },
      { path: 'account', element: <UserAccountPage /> },
      { path: 'chat', element: <ChatPage /> },
    ],
  },
];
