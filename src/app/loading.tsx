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

        {/* Hero shape: overlapping collage of two name lines, the two cards, hint and controls */}
        <div className="mx-auto flex min-h-[calc(100dvh-76px)] w-full max-w-[72rem] flex-col justify-center lg:grid lg:content-center">
          <div className="flex flex-col lg:col-start-1 lg:row-start-1">
            <div className="h-9 w-32 bg-paper-sunken md:h-14 md:w-60" />
            <div className="mt-2 h-9 w-28 bg-paper-sunken md:h-14 md:w-52" />
          </div>
          <div className="mt-6 lg:col-start-1 lg:row-start-1 lg:mt-[calc(0.48*clamp(2rem,6vw,5rem))] lg:ml-[max(calc(3.69*clamp(2rem,6vw,5rem)_+_16px),18.5rem)] lg:w-fit">
            <div className="flex items-center justify-center gap-3 sm:gap-5 lg:justify-start">
              <div className="aspect-[4/5] w-[38%] max-w-[21rem] -rotate-[3deg] bg-paper-sunken lg:w-[22.5rem] lg:max-w-[min(22.5rem,32vw)]" />
              <div className="aspect-[90/55] w-[45%] max-w-[24rem] translate-y-4 rotate-[3deg] bg-paper-sunken lg:-ml-[5.6rem] lg:w-[26rem] lg:max-w-[min(26rem,38vw)] lg:translate-y-10" />
            </div>
            <div className="mx-auto mt-3 h-2.5 w-20 bg-paper-sunken lg:mt-4" />
          </div>
          <div className="mt-8 flex gap-3 md:mt-10 md:gap-4 lg:col-start-1 lg:row-start-1 lg:mt-[calc(1.72*clamp(2rem,6vw,5rem)_+_32px)] lg:self-start">
            <div className="h-11 w-32 rounded-pill bg-paper-sunken" />
            <div className="h-11 w-32 rounded-pill bg-paper-sunken" />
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
