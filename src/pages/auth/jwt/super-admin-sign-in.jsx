import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { JwtAdminSignInView } from 'src/sections/auth/jwt/jwt-admin-sign-in-view';

// ----------------------------------------------------------------------

const metadata = { title: ` ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <JwtAdminSignInView />
    </>
  );
}
