import { lazy, Suspense } from 'react';
import { Navigate, useRoutes } from 'react-router-dom';



import { GuestGuard } from 'src/auth/guard';
import { authRoutes } from './auth';
import { authDemoRoutes } from './auth-demo';
import { componentsRoutes } from './components';
import { dashboardRoutes } from './doctor-dashboard';
import { mainRoutes } from './main';
import { adminDashboardRoutes } from './super-admin-dashboard';
import { SplashScreen } from 'src/components/loading-screen';
import { MainLayout } from 'src/layouts/main';

// ----------------------------------------------------------------------

const HomePage = lazy(() => import('src/pages/home'));

const PrivacyPolicyPage = lazy(() => import('src/pages/privacy-policy'));

const TermsPage = lazy(() => import('src/pages/terms'));

const Jwt = {
  SignInPage: lazy(() => import('src/pages/auth/jwt/sign-in')),
  SignUpPage: lazy(() => import('src/pages/auth/jwt/sign-up')),
};

export function Router() {
  return useRoutes([
    {
      path: '/',
      /**
       * Skip home page
       * element: <Navigate to={CONFIG.auth.redirectPath} replace />,
       */
      element: (
        <Suspense fallback={<SplashScreen />}>
          <MainLayout>
            <HomePage />
          </MainLayout>
        </Suspense>
        // <GuestGuard>
        //   <Jwt.SignInPage />
        // </GuestGuard>
      ),
    },
    // {
    //   path: "privacy-policy",
    //   element: (
    //     <PrivacyPolicyPage />
    //   )
    // },
    {
      path: "terms",
      element: (
        <TermsPage />
      )
    },

    // Auth
    ...authRoutes,
    ...authDemoRoutes,

    // Dashboard
    ...dashboardRoutes,

    // Admin Dashboard
    ...adminDashboardRoutes,

    // Main
    ...mainRoutes,

    // Components
    ...componentsRoutes,

    // No match
    { path: '*', element: <Navigate to="/404" replace /> },
  ]);
}
