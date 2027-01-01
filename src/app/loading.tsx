import { LAYOUT } from "@/lib/constants";

/**
 * Spec 5.2: loading skeletons that match the final layout shapes. No generic
 * spinners anywhere.
 */
export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite" className={LAYOUT.section}>
      <div className={LAYOUT.container}>
        <span className="sr-only">Loading</span>

        {/* Hero shape: masthead over the overlapping collage of cards, hint and controls */}
        <div className="mx-auto flex min-h-[calc(100dvh-76px)] w-full max-w-[min(72rem,90vw)] flex-col items-center justify-center [container-type:inline-size]">
          <div className="h-[12.44cqw] w-full bg-paper-sunken" />
          <div className="mt-6 w-full">
            <div className="flex items-center justify-center gap-3 sm:gap-5 lg:gap-4">
              <div className="aspect-[4/5] w-[38%] max-w-[21rem] -rotate-[3deg] bg-paper-sunken lg:w-[22rem] lg:max-w-[min(22rem,26vw,calc(80vh_-_68px_-_8.85rem_-_9.95cqw))]" />
              <div className="aspect-[90/55] w-[45%] max-w-[24rem] rotate-[3deg] bg-paper-sunken lg:w-[25.3rem] lg:max-w-[min(25.3rem,30vw,calc(92vh_-_78.2px_-_10.1775rem_-_11.4425cqw))]" />
            </div>
            <div className="mx-auto mt-3 h-2.5 w-20 bg-paper-sunken lg:mt-4" />
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3 md:gap-4">
            <div className="h-11 w-40 rounded-pill bg-paper-sunken lg:h-14 lg:w-[11rem]" />
            <div className="h-11 w-36 rounded-pill bg-paper-sunken lg:h-14 lg:w-[10.25rem]" />
          </div>
        </div>

        {/* Compact stat strip shape: six cells, matching StatsStrip */}
        <div className="mt-24 grid grid-cols-2 gap-6 border-y border-line py-6 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex flex-col gap-3">
              <div className="h-8 w-20 bg-paper-sunken" />
              <div className="h-4 w-24 bg-paper-sunken" />
            </div>
          ))}
        </div>

        {/* Work rows shape: featured case-study rows, matching WorkSection */}
        <div className="mt-24 flex flex-col border-t border-line">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="flex items-center gap-6 border-b border-line py-6">
              <div className="aspect-[4/3] w-28 shrink-0 bg-paper-sunken" />
              <div className="flex flex-1 flex-col gap-3">
                <div className="h-4 w-1/3 bg-paper-sunken" />
                <div className="h-8 w-3/5 bg-paper-sunken" />
                <div className="h-4 w-4/5 bg-paper-sunken" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
