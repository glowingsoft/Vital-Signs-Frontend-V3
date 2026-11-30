import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { TranscriptionListView } from 'src/sections/active-sections/transcription/transcription-list-view';
// ----------------------------------------------------------------------

const metadata = { title: `Transcriptions | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
    return (
        <>
            <Helmet>
                <title> {metadata.title}</title>
            </Helmet>

            <TranscriptionListView />

        </>
    );
}
