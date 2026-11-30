import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { DoctorsListView } from '../../../../sections/active-sections/doctors-view/doctors-list-view';


// ----------------------------------------------------------------------

const metadata = { title: `Doctors | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

        <DoctorsListView />

    </>
  );
}
