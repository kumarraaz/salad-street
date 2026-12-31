import type { Metadata } from "next";
import { CtaRow, PageHero } from "@/components/ui";
import Founders, { Team } from "@/components/Founders";
import { FarmStory } from "@/components/Sections";
import { VisionMissionFull } from "@/components/VisionMission";

export const metadata: Metadata = {
  title: "About Us",
  description: "About Salad Street Farms: our hydroponic farm in Greater Noida, our vision, mission and the founder behind our fresh salad greens.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero title="About Salad Street" sub="The people and the promise behind our food." trail={[{ label: "About Us" }]} art="bowlV" />
      <FarmStory />
      <VisionMissionFull />
      <Founders full />
      <Team />
      <section className="sec">
        <div className="wrap">
          <CtaRow label="Shop Now" href="/products" />
        </div>
      </section>
    </>
  );
}
