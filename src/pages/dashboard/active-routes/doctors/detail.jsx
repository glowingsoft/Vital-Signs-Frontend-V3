import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import DoctorDetailView from 'src/sections/active-sections/doctor-detail-view/doctor-detail-view';


// ----------------------------------------------------------------------

const metadata = { title: `Doctor Detail | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

        <DoctorDetailView />

    </>
  );
}
