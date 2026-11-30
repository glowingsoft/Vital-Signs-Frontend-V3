import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { SpecialityListView } from 'src/sections/active-sections/speciality-view/speciality-list-view';


// ----------------------------------------------------------------------

const metadata = { title: `Speciality | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

        <SpecialityListView />

    </>
  );
}
