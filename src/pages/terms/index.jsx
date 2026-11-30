import { Helmet } from 'react-helmet-async';
import { CONFIG } from 'src/config-global';
import TermsView from 'src/sections/terms/view/terms-view';


const metadata = { title: `Privacy Policy - ${CONFIG.site.name}` };
const Page = () => {
  return (
    <>
      <Helmet>
        <title>{metadata.title}</title>
      </Helmet>
      <TermsView />
    </>
  )
}

export default Page