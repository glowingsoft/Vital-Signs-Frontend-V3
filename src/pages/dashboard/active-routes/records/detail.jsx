import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import RecordDetail from 'src/sections/active-sections/record-detail-view/record-detail';


// ----------------------------------------------------------------------

const metadata = { title: `Record Details | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
    return (
        <>
            <Helmet>
                <title> {metadata.title}</title>
            </Helmet>

            <RecordDetail />

        </>
    );
}
