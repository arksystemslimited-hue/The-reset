import SiteHeader from "@/components/SiteHeader";
import PillarHero from "@/components/PillarHero";
import PillarStory from "@/components/PillarStory";
import FlagshipCycle from "@/components/FlagshipCycle";
import OrganisationsDoor from "@/components/OrganisationsDoor";
import { JoinBand, SiteFooter } from "@/components/JoinAndFooter";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <PillarHero />
        <PillarStory />
        <FlagshipCycle />
        <OrganisationsDoor />
        <JoinBand />
      </main>
      <SiteFooter />
    </>
  );
}
