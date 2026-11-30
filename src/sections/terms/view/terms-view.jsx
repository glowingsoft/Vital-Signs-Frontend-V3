// import { useGetPrivacyPolicyInHomeQuery } from 'src/store/Reducer/adminSetting';

import  AboutHero  from "src/sections/about/about-hero"
import  AboutWhat  from "src/sections/about/about-what"

const TermsView = () => {

    // let { data } = useGetPrivacyPolicyInHomeQuery({});

    return (
        <div>
            <AboutHero data={{ title: "Our", list: ["Terms & Conditions"] }} />
            <AboutWhat data={{ title: "", content: data?.body?.terms, image: '/assets/terms.jpg' }} />
        </div>
    )
}

export default TermsView


const data={
    body: {
        terms: "<p>This is a sample terms & conditions content.</p><p>We value your privacy and are committed to protecting your personal information.</p>"
    }
}