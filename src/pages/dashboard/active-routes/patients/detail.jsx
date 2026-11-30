import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import PatientDetailView from 'src/sections/active-sections/patient-detail-view/patient-detail-view';


// ----------------------------------------------------------------------

const metadata = { title: `Patient Detail | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <PatientDetailView />

    </>
  );
}
