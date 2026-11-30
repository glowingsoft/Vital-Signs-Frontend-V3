import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import JWTNewPasswordView from 'src/sections/auth/jwt/jwt-new-password-view';


// ----------------------------------------------------------------------

const metadata = { title: `New Password  - ${CONFIG.site.name}` };

export default function Page() {
    return (
        <>
            <Helmet>
                <title> {metadata.title}</title>
            </Helmet>

            <JWTNewPasswordView />
        </>
    );
}
