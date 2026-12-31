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

        {/* Hero shape: name line, rule + role row, controls, card */}
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-8">
          <div className="flex flex-col md:col-span-6">
            <div className="h-9 w-64 bg-paper-sunken md:h-12 md:w-80" />
            <div className="mt-6 flex items-center gap-4">
              <div className="h-1.5 w-14 bg-paper-sunken md:w-16" />
              <div className="h-3 w-56 bg-paper-sunken" />
            </div>
            <div className="mt-7 flex gap-3 md:gap-4">
              <div className="h-11 w-32 rounded-pill bg-paper-sunken" />
              <div className="h-11 w-44 rounded-pill bg-paper-sunken" />
            </div>
          </div>
          <div className="aspect-[4/5] bg-paper-sunken md:col-span-5 md:col-start-8" />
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
