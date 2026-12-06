import {
  siClaude,
  siDeepseek,
  siDocker,
  siFigma,
  siGit,
  siGithub,
  siGo,
  siGoogleanalytics,
  siGooglecolab,
  siGooglegemini,
  siGooglesheets,
  siHuggingface,
  siJira,
  siJupyter,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siNumpy,
  siPandas,
  siPostman,
  siPostgresql,
  siPython,
  siR,
  siReact,
  siScikitlearn,
  siSqlite,
  siStreamlit,
  siTailwindcss,
  siTrello,
  siTypescript,
  siVercel,
  siVite,
  type SimpleIcon,
} from "simple-icons";
import type { CSSProperties } from "react";

import { SectionHeading } from "@/components/shared/decor";
import { LAYOUT } from "@/lib/constants";

/**
 * The toolkit, as three rails of vendor marks.
 *
 * Logos are rendered from simple-icons path data on the server, so the page
 * ships no icon font and no extra JavaScript. Every pill keeps its wordmark:
 * the logo is recognition, the text is the accessible name. The duplicate half
 * of each rail is the marquee's seam and stays out of the accessibility tree.
 */
type Skill = { label: string; icon: SimpleIcon };

const RAILS: { id: string; label: string; speed: string; items: Skill[] }[] = [
  {
    id: "build",
    label: "Build",
    speed: "46s",
    items: [
      { label: "Next.js", icon: siNextdotjs },
      { label: "TypeScript", icon: siTypescript },
      { label: "React", icon: siReact },
      { label: "Tailwind CSS", icon: siTailwindcss },
      { label: "Node.js", icon: siNodedotjs },
      { label: "Docker", icon: siDocker },
      { label: "Git", icon: siGit },
      { label: "GitHub", icon: siGithub },
      { label: "Vite", icon: siVite },
      { label: "Vercel", icon: siVercel },
    ],
  },
  {
    id: "data",
    label: "Data",
    speed: "54s",
    items: [
      { label: "Python", icon: siPython },
      { label: "Go", icon: siGo },
      { label: "MySQL", icon: siMysql },
      { label: "PostgreSQL", icon: siPostgresql },
      { label: "SQLite", icon: siSqlite },
      { label: "Pandas", icon: siPandas },
      { label: "NumPy", icon: siNumpy },
      { label: "scikit-learn", icon: siScikitlearn },
      { label: "Streamlit", icon: siStreamlit },
      { label: "R", icon: siR },
      { label: "Jupyter", icon: siJupyter },
      { label: "Colab", icon: siGooglecolab },
      { label: "Hugging Face", icon: siHuggingface },
    ],
  },
  {
    id: "toolkit",
    label: "Toolkit",
    speed: "50s",
    items: [
      { label: "Figma", icon: siFigma },
      { label: "Notion", icon: siNotion },
      { label: "Trello", icon: siTrello },
      { label: "Jira", icon: siJira },
      { label: "Google Sheets", icon: siGooglesheets },
      { label: "Analytics", icon: siGoogleanalytics },
      { label: "Postman", icon: siPostman },
      { label: "Claude", icon: siClaude },
      { label: "Gemini", icon: siGooglegemini },
      { label: "DeepSeek", icon: siDeepseek },
    ],
  },
];

function SkillPill({ skill }: { skill: Skill }) {
  return (
    <span className="logo-pill">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={skill.icon.path} />
      </svg>
      {skill.label}
    </span>
  );
}

export function SkillsSection() {
  return (
    <section id="skills" className={`${LAYOUT.section} border-t border-line`}>
      <div className={LAYOUT.container}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="The toolkit">Tools I reach for.</SectionHeading>
          <p className="max-w-[38ch] text-sm text-ink-muted md:text-right">
            Daily drivers and the ones I pick up for a specific job. Hover a rail to hold
            it still.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-5">
          {RAILS.map((rail, index) => (
            <div key={rail.id}>
              <div className="num flex items-baseline justify-between gap-4 text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted">
                <span className="text-ink">
                  {String(index + 1).padStart(2, "0")} / {rail.label}
                </span>
                <span>{rail.items.length} tools</span>
              </div>

              <div
                className={`logo-rail mt-2 border-y border-line py-3 ${
                  index % 2 === 1 ? "logo-rail--reverse" : ""
                }`}
                style={{ "--logo-speed": rail.speed } as CSSProperties}
              >
                <div className="logo-track">
                  {[0, 1].map((copy) => (
                    <div
                      key={copy}
                      className="flex shrink-0 items-center gap-2 pr-2"
                      aria-hidden={copy === 1 ? true : undefined}
                    >
                      {rail.items.map((skill) => (
                        <SkillPill key={`${copy}-${skill.label}`} skill={skill} />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
