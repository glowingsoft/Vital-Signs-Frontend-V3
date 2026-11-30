import { useGetAdminLegalQuery } from 'src/store/Reducer/adminSetting';
import AboutHero from '../about/about-hero'
import AboutWhat from '../about/about-what2'

const TermsAndConditionsView = () => {

    const { data } = useGetAdminLegalQuery({ type: "tac" });

    return (
        <div>
            <AboutHero data={{ title: "Our", list: ["Terms & Conditions"] }} />
            <AboutWhat data={{ title: "", content: data?.tac, image: '/assets/terms.jpg' }} />
        </div>
    )
}

export default TermsAndConditionsView

