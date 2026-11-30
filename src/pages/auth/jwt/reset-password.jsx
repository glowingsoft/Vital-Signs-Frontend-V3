import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import JWTVerifyView from 'src/sections/auth/jwt/jwt-verify-view';


// ----------------------------------------------------------------------

const metadata = { title: `Reset Password - ${CONFIG.site.name}` };

export default function Page() {
    return (
        <>
            <Helmet>
                <title> {metadata.title}</title>
            </Helmet>

            <JWTVerifyView />
        </>
    );
}
