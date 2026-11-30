import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import JWTForgotPasswordView from 'src/sections/auth/jwt/jwt-forgot-password-view';

// ----------------------------------------------------------------------

const metadata = { title: `Forgot Password - ${CONFIG.site.name}` };

export default function Page() {
    return (
        <>
            <Helmet>
                <title> {metadata.title}</title>
            </Helmet>

            <JWTForgotPasswordView />
        </>
    );
}
