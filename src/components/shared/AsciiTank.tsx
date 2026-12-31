"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * The character backdrop: an ASCII aquarium that replaced the galaxy. Fish
 * cross the tank left and right at different depths, rare skeleton fish drift
 * through at a slower pace, and bubbles rise in wobbling streams from the
 * bottom with extra trails released from the live fish's mouths. A sparse
 * drift of punctuation motes adds water depth. Every glyph is painted in the
 * current `--ink` token, so the tank is ink on paper in light mode and paper
 * on ink in dark mode; it never introduces a colour the page does not carry.
 *
 * Layout is measured in 12px cells so the eight-character fish read as medium
 * sized on the same Geist Mono face the site uses for numbers. Fish and
 * bubbles move smoothly in pixel space, then wrap at the tank edges, so the
 * scene feels like an aquarium rather than a stepping grid.
 *
 * Strength: on the home page the backdrop starts strong over the hero and
 * fades to the quiet level across the first viewport of scroll. Every other
 * route uses the quiet level throughout. Opacity is the only difference.
 *
 * Pointer: fish inside a radius around a mouse or pen pointer dart away and
 * settle back into their cruise once the pointer leaves. Touch input is
 * ignored so scrolling a phone never stirs the tank.
 *
 * Budget: no WebGL, 30 fps cap, at most two canvas pixels per CSS pixel, and
 * the loop pauses on a hidden tab. Under prefers-reduced-motion the tank is
 * painted once as a still composition.
 */
const CELL = 12;
const MAX_DPR = 2;
const MAX_FPS = 30;
const HERO_OPACITY = 0.5;
const BASE_OPACITY = 0.22;
const FADE_SCREENS = 0.9;
const POINTER_RADIUS = 16;
const MAX_BUBBLES = 170;
const LAYER_ALPHA = [0.95, 0.74, 0.54] as const;
const BUBBLE_GLYPHS = [".", ".", ".", ".", "o", "o", "o", "O"] as const;
const MOTE_GLYPHS = [".", ".", "'", ",", "`"] as const;

const LIVE_RIGHT = "><(((('>";
const SKELETON_RIGHT = "><((((x>";
const MIRROR: Record<string, string> = {
  ">": "<",
  "<": ">",
  "(": ")",
  ")": "(",
  "'": "`",
  "`": "'",
  x: "x",
};

function mirrorSprite(sprite: string) {
  return [...sprite]
    .reverse()
    .map((char) => MIRROR[char] ?? char)
    .join("");
}

const LIVE_LEFT = mirrorSprite(LIVE_RIGHT);
const SKELETON_LEFT = mirrorSprite(SKELETON_RIGHT);

type Fish = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: 1 | -1;
  speed: number;
  baseY: number;
  bobPhase: number;
  bobSpeed: number;
  bobAmp: number;
  turnAt: number;
  breathAt: number;
  layer: 0 | 1 | 2;
  skeleton: boolean;
  alpha: number;
};

type Bubble = {
  baseX: number;
  x: number;
  y: number;
  vy: number;
  wobbleAmp: number;
  wobbleFreq: number;
  wobblePhase: number;
  glyph: string;
  alpha: number;
  age: number;
};

type Mote = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  glyph: string;
  alpha: number;
  phase: number;
  speed: number;
};

type Stream = { x: number; nextAt: number };

type Tank = {
  cols: number;
  rows: number;
  rand: () => number;
  fish: Fish[];
  bubbles: Bubble[];
  streams: Stream[];
  motes: Mote[];
};

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function makeBubble(
  baseX: number,
  y: number,
  rand: () => number,
  slow = false,
): Bubble {
  return {
    baseX,
    x: baseX,
    y,
    vy: slow ? 2.4 + rand() * 2 : 4.2 + rand() * 4.2,
    wobbleAmp: 0.35 + rand() * 1.15,
    wobbleFreq: 1.6 + rand() * 2.6,
    wobblePhase: rand() * Math.PI * 2,
    glyph: BUBBLE_GLYPHS[Math.floor(rand() * BUBBLE_GLYPHS.length)] ?? ".",
    alpha: 0.45 + rand() * 0.4,
    age: rand() * 4,
  };
}

function buildTank(cols: number, rows: number): Tank {
  const rand = mulberry32(0xf15a11);
  const area = cols * rows;
  const liveCount = Math.round(clamp(area / 1200, 3, 7));
  const skeletonCount = area > 4200 ? 2 : 1;
  const tank: Tank = { cols, rows, rand, fish: [], bubbles: [], streams: [], motes: [] };

  const total = liveCount + skeletonCount;
  for (let i = 0; i < total; i += 1) {
    const skeleton = i >= liveCount;
    const layerRoll = rand();
    const layer: 0 | 1 | 2 = skeleton
      ? layerRoll < 0.55
        ? 1
        : 2
      : layerRoll < 0.28
        ? 0
        : layerRoll < 0.68
          ? 1
          : 2;
    const baseY = rows * (0.1 + rand() * 0.74);
    const fish: Fish = {
      x: ((i + rand()) / total) * cols,
      y: baseY,
      vx: 0,
      vy: 0,
      dir: i % 2 === 0 ? 1 : -1,
      speed: skeleton ? 1.1 + rand() * 0.8 : 1.9 + rand() * 1.7,
      baseY,
      bobPhase: rand() * Math.PI * 2,
      bobSpeed: 0.5 + rand() * 0.8,
      bobAmp: 0.5 + rand() * 1.1,
      turnAt: 9 + rand() * 16,
      breathAt: 1.5 + rand() * 5,
      layer,
      skeleton,
      alpha: (LAYER_ALPHA[layer] ?? 1) * (skeleton ? 0.85 : 1),
    };
    fish.vx = fish.dir * fish.speed;
    tank.fish.push(fish);
  }

  const streamCount = Math.round(clamp(cols / 20, 2, 7));
  for (let i = 0; i < streamCount; i += 1) {
    const stream: Stream = {
      x: clamp(((i + 0.5 + (rand() - 0.5) * 0.7) * cols) / streamCount, 1, cols - 1),
      nextAt: rand() * 1.4,
    };
    tank.streams.push(stream);
    const seeded = 4 + Math.floor(rand() * 4);
    for (let j = 0; j < seeded; j += 1) {
      const bubble = makeBubble(stream.x + (rand() - 0.5) * 0.8, rand() * rows, rand);
      bubble.age += (rows - bubble.y) / bubble.vy;
      tank.bubbles.push(bubble);
    }
  }

  for (const fish of tank.fish) {
    if (fish.skeleton || rand() < 0.35) continue;
    tank.bubbles.push(makeBubble(fish.x + fish.dir * 2.8, fish.y - 0.6, rand, true));
  }

  const moteCount = Math.round(clamp(area / 220, 8, 46));
  for (let i = 0; i < moteCount; i += 1) {
    tank.motes.push({
      x: rand() * cols,
      y: rand() * rows,
      vx: (rand() - 0.5) * 0.25,
      vy: -(0.08 + rand() * 0.28),
      glyph: MOTE_GLYPHS[Math.floor(rand() * MOTE_GLYPHS.length)] ?? ".",
      alpha: 0.35 + rand() * 0.3,
      phase: rand() * Math.PI * 2,
      speed: 0.6 + rand() * 1,
    });
  }

  return tank;
}

function spriteFor(fish: Fish) {
  if (fish.skeleton) return fish.dir > 0 ? SKELETON_RIGHT : SKELETON_LEFT;
  return fish.dir > 0 ? LIVE_RIGHT : LIVE_LEFT;
}

export function AsciiTank() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const homeRef = useRef(isHome);
  const syncOpacityRef = useRef<(() => void) | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    homeRef.current = isHome;
    syncOpacityRef.current?.();
  }, [isHome]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrapper || !canvas || !ctx) return undefined;

    let tank = buildTank(1, 1);
    let width = 1;
    let height = 1;
    let dpr = 1;
    let color = "#0e0f1a";
    let fontFamily = "ui-monospace, monospace";
    let fontSize = Math.round(CELL * 0.92);
    let raf = 0;
    let last = 0;
    let clock = 0;
    let running = false;
    let disposed = false;
    let reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const pointer = { x: 0, y: 0, active: false, strength: 0 };

    const applyOpacity = () => {
      let opacity = BASE_OPACITY;
      if (homeRef.current) {
        const viewport = window.innerHeight || 1;
        const progress = clamp(window.scrollY / (viewport * FADE_SCREENS), 0, 1);
        const eased = progress * progress * (3 - 2 * progress);
        opacity = HERO_OPACITY + (BASE_OPACITY - HERO_OPACITY) * eased;
      }
      wrapper.style.opacity = opacity.toFixed(3);
    };
    syncOpacityRef.current = applyOpacity;

    const readStyle = () => {
      const styles = getComputedStyle(wrapper);
      color = styles.color || color;
      fontFamily = styles.fontFamily || fontFamily;
      ctx.font = `500 ${fontSize}px ${fontFamily}`;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = `500 ${fontSize}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;

      for (const mote of tank.motes) {
        const twinkle = 0.55 + 0.45 * Math.sin(clock * mote.speed + mote.phase);
        ctx.globalAlpha = mote.alpha * twinkle;
        ctx.fillText(mote.glyph, mote.x * CELL, mote.y * CELL);
      }

      for (const bubble of tank.bubbles) {
        const shimmer = 0.78 + 0.22 * Math.sin(bubble.age * bubble.wobbleFreq * 1.3 + bubble.wobblePhase);
        ctx.globalAlpha = bubble.alpha * shimmer;
        ctx.fillText(bubble.glyph, bubble.x * CELL, bubble.y * CELL);
      }

      for (const fish of tank.fish) {
        ctx.globalAlpha = fish.alpha;
        ctx.fillText(spriteFor(fish), fish.x * CELL, fish.y * CELL);
      }
      ctx.globalAlpha = 1;
    };

    const step = (dt: number) => {
      clock += dt;
      const rand = tank.rand;
      const { cols, rows } = tank;

      pointer.strength +=
        ((pointer.active ? 1 : 0) - pointer.strength) * (1 - Math.exp(-dt * 5));

      for (const fish of tank.fish) {
        const cruise = fish.dir * fish.speed;
        fish.vx += (cruise - fish.vx) * (1 - Math.exp(-dt * 1.2));

        const bob = Math.sin(clock * fish.bobSpeed + fish.bobPhase) * fish.bobAmp;
        fish.vy += (fish.baseY + bob - fish.y) * 1.9 * dt;

        if (pointer.strength > 0.02) {
          const dx = fish.x - pointer.x;
          const dy = fish.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < POINTER_RADIUS * POINTER_RADIUS && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / POINTER_RADIUS;
            const push = falloff * falloff * 70 * pointer.strength;
            fish.vx += (dx / dist) * push * dt;
            fish.vy += (dy / dist) * push * dt * 0.8;
          }
        }

        fish.vy *= Math.exp(-dt * 1.1);
        fish.vx = clamp(fish.vx, -10, 10);
        fish.vy = clamp(fish.vy, -7, 7);
        fish.x += fish.vx * dt;
        fish.y = clamp(fish.y + fish.vy * dt, 2, rows - 2);

        if (clock > fish.turnAt) {
          fish.dir = (fish.dir > 0 ? -1 : 1) as 1 | -1;
          fish.turnAt = clock + 10 + rand() * 16;
        }

        if (fish.dir > 0 && fish.x > cols + 6) {
          fish.x = -6;
          fish.baseY = rows * (0.1 + rand() * 0.74);
          fish.y = fish.baseY;
          fish.vx = fish.dir * fish.speed;
        } else if (fish.dir < 0 && fish.x < -6) {
          fish.x = cols + 6;
          fish.baseY = rows * (0.1 + rand() * 0.74);
          fish.y = fish.baseY;
          fish.vx = fish.dir * fish.speed;
        }

        if (!fish.skeleton && clock > fish.breathAt) {
          if (tank.bubbles.length < MAX_BUBBLES) {
            tank.bubbles.push(makeBubble(fish.x + fish.dir * 2.8, fish.y - 0.6, rand, true));
          }
          fish.breathAt = clock + 2.6 + rand() * 4.2;
        }
      }

      for (const stream of tank.streams) {
        if (clock < stream.nextAt) continue;
        stream.nextAt = clock + 0.55 + rand() * 0.95;
        if (tank.bubbles.length < MAX_BUBBLES) {
          const bubble = makeBubble(stream.x + (rand() - 0.5) * 0.8, rows + 1, rand);
          bubble.age = 0;
          tank.bubbles.push(bubble);
        }
      }

      for (let i = tank.bubbles.length - 1; i >= 0; i -= 1) {
        const bubble = tank.bubbles[i];
        if (!bubble) continue;
        bubble.age += dt;
        bubble.y -= bubble.vy * dt;
        bubble.x =
          bubble.baseX + Math.sin(bubble.age * bubble.wobbleFreq + bubble.wobblePhase) * bubble.wobbleAmp;
        if (bubble.y < -2 || bubble.age > 40) tank.bubbles.splice(i, 1);
      }

      for (const mote of tank.motes) {
        mote.x += mote.vx * dt;
        mote.y += mote.vy * dt;
        if (mote.y < -1) {
          mote.y = rows + 1;
          mote.x = rand() * cols;
        }
        if (mote.x < -1) mote.x = cols + 1;
        else if (mote.x > cols + 1) mote.x = -1;
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!running || document.hidden) return;
      if (last && now - last < 1000 / MAX_FPS - 1) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = last ? clamp((now - last) / 1000, 0.0005, 0.05) : 1 / 60;
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (reduceMotion || document.hidden || raf) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };

    const resize = () => {
      // Measure the viewport, never the wrapper: the canvas lives inside the
      // wrapper, so sizing from wrapper.clientHeight creates a feedback loop
      // that balloons the canvas if the fixed-position CSS fails to load.
      const root = document.documentElement;
      const nextWidth = Math.max(1, root.clientWidth || window.innerWidth || 1);
      const nextHeight = Math.max(1, window.innerHeight || root.clientHeight || 1);
      if (nextWidth === width && nextHeight === height && tank.cols > 1) return;
      width = nextWidth;
      height = nextHeight;
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.max(1, Math.ceil(width / CELL));
      const rows = Math.max(1, Math.ceil(height / CELL));
      clock = 0;
      tank = buildTank(cols, rows);
      pointer.x = clamp(pointer.x, 0, cols);
      pointer.y = clamp(pointer.y, 0, rows);
      draw();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX / CELL;
      pointer.y = event.clientY / CELL;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (reduceMotion) draw();
      else wake();
    };

    const onScroll = () => applyOpacity();

    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      if (reduceMotion) {
        stop();
        pointer.strength = 0;
        draw();
      } else {
        wake();
      }
    };

    const themeObserver = new MutationObserver(() => {
      readStyle();
      if (!running) draw();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrapper);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("scroll", onScroll, { passive: true });
    motionQuery?.addEventListener("change", onMotionChange);

    readStyle();
    resize();
    applyOpacity();
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (disposed) return;
        readStyle();
        if (!running) draw();
      });
    }
    if (reduceMotion) draw();
    else wake();

    return () => {
      disposed = true;
      stop();
      if (syncOpacityRef.current === applyOpacity) syncOpacityRef.current = null;
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerLeave);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      motionQuery?.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden
      ref={wrapperRef}
      className="ascii-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -11,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ display: "block", width: "100%", height: "100%" }}
      />
    </div>
  );
}
