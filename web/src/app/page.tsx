import PillarHero from "@/components/PillarHero";
import PillarStory from "@/components/PillarStory";
import FlagshipCycle from "@/components/FlagshipCycle";
import OrganisationsDoor from "@/components/OrganisationsDoor";
import { JoinBand } from "@/components/JoinAndFooter";

export default function Home() {
  return (
    <main>
      <PillarHero />
      <PillarStory />
      <FlagshipCycle />
      <OrganisationsDoor />
      <JoinBand />
    </main>
  );
}
