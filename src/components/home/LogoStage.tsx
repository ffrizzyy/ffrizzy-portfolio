"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

import ElectricLogo from "@/components/reactbits/ElectricLogo";

/**
 * The mark, lit from inside. The component traces the outline SVG's alpha and
 * runs electric strands along it, so the logo itself is the animation. Theme
 * picks the matching outline file and the emission curve; both plates use the
 * signal family rather than a second accent.
 */
export function LogoStage() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";

  return (
    <div className="mx-auto h-80 w-full max-w-2xl sm:h-[22rem] md:h-[26rem]">
      <ElectricLogo
        src={dark ? "/brand/ffr-mark-white-outline.svg" : "/brand/ffr-mark-black-outline.svg"}
        theme={dark ? "dark" : "light"}
        color={dark ? "#e8ecff" : "#1d2eb8"}
        glowColor={dark ? "#7c8dff" : "#4a5cf0"}
        scale={0.46}
        intensity={1}
        glow={1}
        thickness={1.5}
        strands={4}
        bend={0.55}
        crackle={1.4}
        arcs={1}
        flicker={0.5}
        speed={2}
      />
    </div>
  );
}
