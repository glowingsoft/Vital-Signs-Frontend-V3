import { Helmet } from 'react-helmet-async';
import TermsAndConditionsView from 'src/sections/terms-and-conditions/view/view';
// components


// ----------------------------------------------------------------------

export default function TermsOfServices() {
  return (
    <>
      <Helmet>
        <title> Terms and Conditions</title>
      </Helmet>

      <TermsAndConditionsView />
    </>
  );
}
