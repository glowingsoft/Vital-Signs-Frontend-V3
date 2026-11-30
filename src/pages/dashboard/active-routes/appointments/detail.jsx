import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import AppointmentDetailView from 'src/sections/active-sections/appointment-detail-view/appointment-detail-view';


// ----------------------------------------------------------------------

const metadata = { title: `Appointment Detail | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

        <AppointmentDetailView />

    </>
  );
}
