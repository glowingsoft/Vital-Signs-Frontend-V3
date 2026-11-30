

import  AboutHero  from "src/sections/about/about-hero"
import AboutWhat from "src/sections/about/about-what";
import { useGetAdminLegalQuery } from "src/store/Reducer/adminSetting";

const PrivacyPolicyView = () => {

  const { data } = useGetAdminLegalQuery({ type: "privacy" });


    return (
        <div>
            <AboutHero data={{ title: "Our", list: [("Privacy Policy")] }} />
            <AboutWhat data={{ title: "", content: data?.privacy, image: '/assets/privacy-policy.jpeg' }} />
        </div>
    )
}

export default PrivacyPolicyView
