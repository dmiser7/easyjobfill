import { Seo } from 'src/ui/components/seo';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { Layout as MarketingLayout } from 'src/ui/layouts/marketing';
import { MarketingHero } from 'src/ui/sections/marketing/marketing-hero';
import { MarketingAudiences } from 'src/ui/sections/marketing/marketing-audiences';
import { MarketingHowItWorks } from 'src/ui/sections/marketing/marketing-how-it-works';
import { MarketingTeam } from 'src/ui/sections/marketing/marketing-team';
import { MarketingPricing } from 'src/ui/sections/marketing/marketing-pricing';
import { MarketingFinalCta } from 'src/ui/sections/marketing/marketing-final-cta';

const Page = () => {
  usePageView();

  return (
    <>
      <Seo title="easyJOBFILL — Recruitment Simplified" />
      <MarketingHero />
      <MarketingAudiences />
      <MarketingHowItWorks />
      <MarketingTeam />
      <MarketingPricing />
      <MarketingFinalCta />
    </>
  );
};

Page.getLayout = (page) => <MarketingLayout>{page}</MarketingLayout>;

export default Page;
