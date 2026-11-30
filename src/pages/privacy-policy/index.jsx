import { Helmet } from 'react-helmet-async';
import { CONFIG } from 'src/config-global';
import PrivacyPolicyView from 'src/sections/privacy-policy/view/privacy-policy-view';


const metadata = { title: `Privacy Policy - ${CONFIG.site.name}` };
const Page = () => {
  return (
    <>
      <Helmet>
        <title>{metadata.title}</title>
      </Helmet>
      <PrivacyPolicyView />
    </>
  )
}

export default Page