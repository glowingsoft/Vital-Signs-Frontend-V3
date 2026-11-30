import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { AppointmentListView } from 'src/sections/active-sections/appointments-view/appointments-list-view';


// ----------------------------------------------------------------------

const metadata = { title: `Appointments | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

        <AppointmentListView />

    </>
  );
}
