import { StoryHero } from "@/components/story/StoryHero";
import { Stockists } from "@/components/sections/Stockists";
import { Method } from "@/components/sections/Method";
import { Results } from "@/components/sections/Results";
import { FinalCta } from "@/components/sections/FinalCta";

export default function Home() {
  return (
    <main id="main">
      <StoryHero />
      <Stockists />
      <Method />
      <Results />
      <FinalCta />
    </main>
  );
}
