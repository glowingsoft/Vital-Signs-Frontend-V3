import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { SourcesListView } from 'src/sections/active-sections/sources-view/sources-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Sources | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <SourcesListView />
    </>
  );
}
