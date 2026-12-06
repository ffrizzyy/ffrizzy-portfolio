import { LogoStage } from "@/components/home/LogoStage";
import { LAYOUT } from "@/lib/constants";

/**
 * The mark, given a room of its own. The icon is the content: no heading,
 * copy, seal, or download list repeats what the nav and footer already show.
 */
export function LogoSection() {
  return (
    <section id="logo" aria-labelledby="logo-title" className={`${LAYOUT.section} border-t border-line`}>
      <div className={LAYOUT.container}>
        <h2 id="logo-title" className="sr-only">
          The ffrizzy mark
        </h2>
        <div className="py-4 md:py-8">
          <LogoStage />
        </div>
      </div>
    </section>
  );
}
