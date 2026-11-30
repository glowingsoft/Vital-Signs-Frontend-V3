import { Helmet } from 'react-helmet-async';
import { useMockedUser } from 'src/auth/hooks';

import { CONFIG } from 'src/config-global';

import { OverviewAppView } from 'src/sections/overview/app/view';

import { DoctorAppView } from 'src/sections/overview/app/view';

// ----------------------------------------------------------------------

const metadata = { title: `Dashboard - ${CONFIG.site.name}` };

export default function OverviewAppPage() {

  const { user } = useMockedUser();

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      {user.permission === 0 ? <OverviewAppView /> : <DoctorAppView />}

    </>
  );
}
