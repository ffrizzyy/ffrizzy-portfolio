"use client";

import { motion, useReducedMotion } from "motion/react";
import type { KeyboardEvent, ReactNode } from "react";
import { useState } from "react";

import { Icon } from "@/components/shared/Icon";
import { cn } from "@/lib/utils";

/**
 * Spec 2.7 carousel: one slide at a time inside a hairline-bordered
 * --paper-raised box at radius 0. A mono counter, wrapping 44px square
 * prev/next buttons, and progress dots where the active one stretches to 56px
 * in signal. The dots keep their 6px height but carry a pseudo-element that
 * widens the hit area to 24px on mobile, so the control passes WCAG 2.2
 * SC 2.5.8 without changing what is drawn. Arrow keys switch slides while a
 * dot or an arrow has focus. No autoplay, which is also a spec 2.8 ban.
 *
 * Spec 4.5 adds touch swipe, which is the one thing here CSS cannot do, so it
 * is the only reason Motion is imported. It is switched off entirely under
 * prefers-reduced-motion.
 *
 * Slides arrive as already-rendered nodes so this can stay a client leaf while
 * the slide content itself is rendered on the server.
 */
export function Carousel({
  slides,
  labels,
  ariaLabel,
  className,
}: {
  slides: ReactNode[];
  labels: string[];
  ariaLabel: string;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  // Which way the last move went, so the incoming slide enters from the side the
  // reader is travelling toward. Reset is unnecessary: every change sets it.
  const [direction, setDirection] = useState<1 | -1>(1);
  const reduceMotion = useReducedMotion();
  const count = slides.length;

  const go = (next: number) => {
    const target = ((next % count) + count) % count;
    if (target === index) return;
    setDirection(next > index ? 1 : -1);
    setIndex(target);
  };

  /**
   * Only the carousel's own controls opt into arrow-key paging. Without this
   * guard a focused link inside a slide would have ArrowLeft/ArrowRight
   * swallowed, so the reader could not move the caret or scroll the slide.
   */
  const onKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    const fromControl =
      target === event.currentTarget || target.closest("[data-carousel-control]");
    if (!fromControl) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1);
    }
  };

  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={cn("relative", className)}
    >
      {/* The stage supplies the perspective and the plate behind the sheet, so
          the incoming slide travels forward out of the page rather than sliding
          flat across it. Every control below is unchanged. */}
      <div className="carousel-stage">
        {/* Keyed on index so the slide-in animation replays on every change.
            The live region lives outside it: a region that is rebuilt with the
            slide is a new node to assistive technology, and a new node does not
            announce. */}
        <motion.div
          key={index}
          className={cn(
            "slide-panel carousel-slide",
            direction < 0 && "slide-panel-back",
          )}
          drag={reduceMotion ? false : "x"}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          dragMomentum={false}
          onDragEnd={(_event, info) => {
            if (reduceMotion) return;
            if (info.offset.x < -60 || info.velocity.x < -400) go(index + 1);
            else if (info.offset.x > 60 || info.velocity.x > 400) go(index - 1);
          }}
        >
          <div
            role="group"
            aria-roledescription="slide"
            aria-label={labels[index] ?? `Slide ${index + 1}`}
          >
            {slides[index]}
          </div>
        </motion.div>
        <p aria-live="polite" className="sr-only">
          Slide {index + 1} of {count}: {labels[index] ?? ""}
        </p>
      </div>

      <div className="mt-2 flex items-center justify-between gap-4 border border-line bg-paper-raised p-4">
        <p className="num text-sm text-ink-muted">
          {pad(index + 1)} / {pad(count)}
        </p>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            {slides.map((_, dotIndex) => (
              <button
                key={dotIndex}
                type="button"
                data-carousel-control
                aria-label={`Go to slide ${dotIndex + 1}: ${labels[dotIndex] ?? ""}`}
                aria-current={dotIndex === index}
                onClick={() => go(dotIndex)}
                className={cn(
                  // touch-target-pill widens the hit area to 24px tall without
                  // touching the 6px dot itself. The dots were the other half of
                  // the SC 2.5.8 finding: the arrows are 44px, the dots were 6px.
                  "touch-target touch-target-pill h-1.5 rounded-pill transition-[width,background-color] duration-200 ease-zine",
                  dotIndex === index ? "w-14 bg-signal" : "w-9 bg-line hover:bg-ink-muted",
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-carousel-control
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="grid size-11 place-items-center border-2 border-ink text-ink transition-colors hover:bg-signal hover:text-on-signal active:scale-[0.94]"
            >
              <Icon name="CaretLeft" size={18} />
            </button>
            <button
              type="button"
              data-carousel-control
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="grid size-11 place-items-center border-2 border-ink text-ink transition-colors hover:bg-signal hover:text-on-signal active:scale-[0.94]"
            >
              <Icon name="CaretRight" size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
