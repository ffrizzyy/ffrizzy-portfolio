"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * The character backdrop that replaced the WebGL galaxy. It is a murmuration
 * of ASCII birds crossing a fixed canvas behind the page, with a sparse drift
 * of punctuation motes for depth. Every glyph is painted in the current
 * `--ink` token, so the flock is ink on paper in light mode and paper on ink
 * in dark mode; it never introduces a colour the page does not already carry.
 *
 * The scene is simulated in grid cells and quantised to the cell before
 * painting, so the birds move continuously while every mark still lands on the
 * same 14px Geist Mono grid the site uses for numbers.
 *
 * Strength: on the home page the backdrop starts strong over the hero and
 * fades to the quiet level across the first viewport of scroll. Every other
 * route uses the quiet level throughout. Opacity is the only difference.
 *
 * Pointer: birds inside a radius around a mouse or pen pointer are pushed away
 * and drift back into formation once the pointer leaves. Touch input is
 * ignored so scrolling a phone never stirs the flock.
 *
 * Budget: no WebGL, 30 fps cap, at most two canvas pixels per CSS pixel, and
 * the loop pauses on a hidden tab. Under prefers-reduced-motion the flock is
 * painted once as a still composition.
 */
const CELL = 14;
const MAX_DPR = 2;
const MAX_FPS = 30;
const HERO_OPACITY = 0.5;
const BASE_OPACITY = 0.22;
const FADE_SCREENS = 0.9;
const POINTER_RADIUS = 17;
const LAYER_ALPHA = [0.95, 0.74, 0.54] as const;
const MOTE_GLYPHS = [".", ".", ".", "'", "`", ",", "~"] as const;

type Bird = {
  phase: number;
  omega: number;
  rx: number;
  ry: number;
  wobble: number;
  flapOffset: number;
  flapRate: number;
  layer: 0 | 1 | 2;
  x: number;
  y: number;
  vx: number;
  vy: number;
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

type Scene = {
  cols: number;
  rows: number;
  birds: Bird[];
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

function flockTarget(bird: Bird, time: number, scene: Scene) {
  const { cols, rows } = scene;
  const cx = cols * (0.5 + 0.26 * Math.sin(time * 0.06) + 0.06 * Math.sin(time * 0.17 + 0.8));
  const cy = rows * (0.44 + 0.2 * Math.sin(time * 0.08 + 0.4) + 0.05 * Math.cos(time * 0.21));
  const spanX = cols * 0.3;
  const spanY = rows * 0.22;
  const angle = bird.phase + time * bird.omega;
  const breath = 0.78 + 0.22 * Math.sin(time * 0.15 + bird.wobble);
  return {
    x: clamp(cx + Math.cos(angle) * spanX * bird.rx * breath, 0, cols),
    y: clamp(cy + Math.sin(angle + bird.wobble) * spanY * bird.ry * breath, 0, rows),
  };
}

function buildScene(cols: number, rows: number): Scene {
  const random = mulberry32(0x5eed11);
  const area = cols * rows;
  const birdCount = Math.round(clamp(area / 95, 14, 72));
  const motesCount = Math.round(clamp(area / 150, 12, 56));
  const scene: Scene = { cols, rows, birds: [], motes: [] };

  for (let i = 0; i < birdCount; i += 1) {
    const roll = random();
    const layer: 0 | 1 | 2 = roll < 0.28 ? 0 : roll < 0.68 ? 1 : 2;
    const bird: Bird = {
      phase: random() * Math.PI * 2,
      omega: (0.42 + random() * 0.36) * (i % 11 === 0 ? -1 : 1),
      rx: 0.35 + random() * 0.65,
      ry: 0.35 + random() * 0.65,
      wobble: random() * Math.PI * 2,
      flapOffset: random() * Math.PI * 2,
      flapRate: (layer === 2 ? 5 : 7) + random() * 4,
      layer,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
    };
    const start = flockTarget(bird, 0, scene);
    bird.x = start.x;
    bird.y = start.y;
    scene.birds.push(bird);
  }

  for (let i = 0; i < motesCount; i += 1) {
    const roll = random();
    scene.motes.push({
      x: random() * cols,
      y: random() * rows,
      vx: (random() - 0.5) * 0.5,
      vy: -(0.12 + random() * 0.3),
      glyph: MOTE_GLYPHS[Math.floor(roll * MOTE_GLYPHS.length)] ?? ".",
      alpha: 0.4 + random() * 0.35,
      phase: random() * Math.PI * 2,
      speed: 0.7 + random() * 1.1,
    });
  }

  return scene;
}

function glyphFor(bird: Bird, time: number) {
  const wing = Math.sin(time * bird.flapRate + bird.flapOffset);
  if (bird.layer === 2) return wing > 0.2 ? "~" : "-";
  if (wing > 0.45) return "^";
  if (wing < -0.45) return "v";
  return "~";
}

export function AsciiFlock() {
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

    let scene = buildScene(1, 1);
    let width = 1;
    let height = 1;
    let dpr = 1;
    let color = "#0e0f1a";
    let fontFamily = "ui-monospace, monospace";
    let fontSize = Math.round(CELL * 0.88);
    let raf = 0;
    let last = 0;
    let clock = 0;
    let running = false;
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

      for (const mote of scene.motes) {
        const twinkle = 0.55 + 0.45 * Math.sin(clock * mote.speed + mote.phase);
        ctx.globalAlpha = mote.alpha * twinkle;
        ctx.fillText(mote.glyph, (mote.x + 0.5) * CELL, (mote.y + 0.5) * CELL);
      }

      const occupied = new Set<number>();
      for (const bird of scene.birds) {
        const col = Math.round(bird.x);
        const row = Math.round(bird.y);
        if (col < 0 || row < 0 || col >= scene.cols || row >= scene.rows) continue;
        const key = row * scene.cols + col;
        if (occupied.has(key)) continue;
        occupied.add(key);
        ctx.globalAlpha = LAYER_ALPHA[bird.layer] ?? 1;
        ctx.fillText(glyphFor(bird, clock), (col + 0.5) * CELL, (row + 0.5) * CELL);
      }
      ctx.globalAlpha = 1;
    };

    const step = (dt: number) => {
      clock += dt;

      pointer.strength +=
        ((pointer.active ? 1 : 0) - pointer.strength) * (1 - Math.exp(-dt * 5));

      for (const bird of scene.birds) {
        const target = flockTarget(bird, clock, scene);
        bird.vx += (target.x - bird.x) * 2.1 * dt;
        bird.vy += (target.y - bird.y) * 2.1 * dt;

        if (pointer.strength > 0.02) {
          const dx = bird.x - pointer.x;
          const dy = bird.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < POINTER_RADIUS * POINTER_RADIUS && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / POINTER_RADIUS;
            const push = falloff * falloff * 150 * pointer.strength;
            bird.vx += (dx / dist) * push * dt;
            bird.vy += (dy / dist) * push * dt;
          }
        }

        const damping = Math.exp(-dt * 1.35);
        bird.vx *= damping;
        bird.vy *= damping;
        const speed = Math.hypot(bird.vx, bird.vy);
        if (speed > 30) {
          bird.vx = (bird.vx / speed) * 30;
          bird.vy = (bird.vy / speed) * 30;
        }
        bird.x += bird.vx * dt;
        bird.y += bird.vy * dt;

        if (bird.x < -3) {
          bird.x = -3;
          bird.vx = Math.abs(bird.vx) * 0.3;
        } else if (bird.x > scene.cols + 3) {
          bird.x = scene.cols + 3;
          bird.vx = -Math.abs(bird.vx) * 0.3;
        }
        if (bird.y < -3) {
          bird.y = -3;
          bird.vy = Math.abs(bird.vy) * 0.3;
        } else if (bird.y > scene.rows + 3) {
          bird.y = scene.rows + 3;
          bird.vy = -Math.abs(bird.vy) * 0.3;
        }
      }

      for (const mote of scene.motes) {
        mote.x += mote.vx * dt;
        mote.y += mote.vy * dt;
        if (mote.y < -1) {
          mote.y = scene.rows + 1;
          mote.x = ((mote.x % scene.cols) + scene.cols) % scene.cols;
        }
        if (mote.x < -1) mote.x = scene.cols + 1;
        else if (mote.x > scene.cols + 1) mote.x = -1;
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
      const nextWidth = Math.max(1, wrapper.clientWidth);
      const nextHeight = Math.max(1, wrapper.clientHeight);
      if (nextWidth === width && nextHeight === height && scene.cols > 1) return;
      width = nextWidth;
      height = nextHeight;
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.max(1, Math.ceil(width / CELL));
      const rows = Math.max(1, Math.ceil(height / CELL));
      scene = buildScene(cols, rows);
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
        readStyle();
        if (!running) draw();
      });
    }
    if (reduceMotion) draw();
    else wake();

    return () => {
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
    <div aria-hidden ref={wrapperRef} className="ascii-backdrop">
      <canvas ref={canvasRef} />
    </div>
  );
}
