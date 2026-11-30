import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { SupportListView } from 'src/sections/active-sections/requests-view/support-view/supports-list-view';


// ----------------------------------------------------------------------

const metadata = { title: `Contact Support | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <SupportListView />
    </>
  );
}
