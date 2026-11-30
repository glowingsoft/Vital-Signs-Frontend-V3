import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { SpecialistListView } from 'src/sections/active-sections/hospital-and-specialist-view/specialist-view/specialist-list-view';


// ----------------------------------------------------------------------

const metadata = { title: `Specialist | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <SpecialistListView  />
    </>
  );
}
