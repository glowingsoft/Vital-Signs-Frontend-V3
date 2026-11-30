import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import TranscriptionDetailView from 'src/sections/active-sections/transcription-detail-view/transcription-detail-view';


// ----------------------------------------------------------------------

const metadata = { title: `Appointment Detail | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
    return (
        <>
            <Helmet>
                <title> {metadata.title}</title>
            </Helmet>

            <TranscriptionDetailView />

        </>
    );
}
