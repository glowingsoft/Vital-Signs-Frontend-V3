import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { HospitalListView } from 'src/sections/active-sections/hospital-and-specialist-view/hospital-view/hospital-list-view';


// ----------------------------------------------------------------------

const metadata = { title: `Hospital | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <HospitalListView  />
    </>
  );
}
