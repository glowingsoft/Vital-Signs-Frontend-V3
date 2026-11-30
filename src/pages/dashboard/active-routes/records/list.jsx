import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { RecordListView } from 'src/sections/active-sections/records-view/records-list-view';


// ----------------------------------------------------------------------

const metadata = { title: `Records | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

        <RecordListView />

    </>
  );
}
