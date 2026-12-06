import { ContactForm } from "@/components/home/ContactForm";
import { Hero } from "@/components/home/Hero";
import { StatsStrip } from "@/components/home/StatsStrip";
import { WorkSection } from "@/components/home/WorkSection";
import { WritingSection } from "@/components/home/WritingSection";
import { reportMissingAssets } from "@/lib/assets.server";
import { projectList, writingList } from "@/lib/content";

/**
 * The tight five: hero, numbers, work, writing, contact.
 *
 * Skills moved to /cv, where the CV's own taxonomy already lives, and the
 * audience-growth section folded into the Social tab of Writing and content.
 * What remains is the path a reader takes: who this is, the proof in numbers,
 * the projects, the published work, and the way to get in touch.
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
      <WritingSection />
      <ContactForm />
    </>
  );
}
