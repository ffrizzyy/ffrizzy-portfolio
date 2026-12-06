import { ContactForm } from "@/components/home/ContactForm";
import { Hero } from "@/components/home/Hero";
import { LogoSection } from "@/components/home/LogoSection";
import { SkillsSection } from "@/components/home/SkillsSection";
import { StatsStrip } from "@/components/home/StatsStrip";
import { WorkSection } from "@/components/home/WorkSection";
import { WritingSection } from "@/components/home/WritingSection";
import { reportMissingAssets } from "@/lib/assets.server";
import { projectList, writingList } from "@/lib/content";

/**
 * The reading path: who this is, the numbers, the work, the skills, the
 * published work, the mark, and the way in.
 *
 * Skills map the areas the CV names to the tools behind each one, and the logo
 * showcase gives the mark a room of its own after the writing, where a reader
 * who has scrolled this far is deciding whether to trust the brand.
 */
export default function Home() {
  if (process.env.NODE_ENV !== "production") {
    // Spec 7.1 invariant 2: report asset gaps in dev rather than render a
    // silently empty box. The placeholder frame covers the visual side.
    reportMissingAssets(
      [
        "/images/portrait.webp",
        ...projectList.map((project) => project.cover).filter((cover): cover is string => Boolean(cover)),
        ...writingList.map((item) => item.cover),
      ],
      "Home",
    );
  }

  return (
    <>
      <Hero />
      <StatsStrip />
      <WorkSection />
      <SkillsSection />
      <WritingSection />
      <LogoSection />
      <ContactForm />
    </>
  );
}
