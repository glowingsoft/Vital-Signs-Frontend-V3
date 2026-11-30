import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { PatientsListView } from 'src/sections/active-sections/patients-view/patients-list-view';


// ----------------------------------------------------------------------

const metadata = { title: `Patients | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <PatientsListView />

    </>
  );
}
