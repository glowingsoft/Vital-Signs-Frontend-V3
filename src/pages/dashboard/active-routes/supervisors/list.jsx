import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { SupervisorsListView } from 'src/sections/active-sections/supervisors-view/supervisors-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Supervisors | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <SupervisorsListView />
    </>
  );
}
