import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { ContactListView } from 'src/sections/active-sections/requests-view/contact-view/contact-list-view';


// ----------------------------------------------------------------------

const metadata = { title: `Contact Us | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <ContactListView />
    </>
  );
}
