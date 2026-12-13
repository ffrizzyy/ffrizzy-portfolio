import {
  siBuffer,
  siClaude,
  siDavinciresolve,
  siDeepseek,
  siDocker,
  siGit,
  siGithub,
  siGoogleanalytics,
  siGooglegemini,
  siGooglecolab,
  siGooglesheets,
  siHuggingface,
  siInstagram,
  siJupyter,
  siLangchain,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siNumpy,
  siOllama,
  siPandas,
  siPlotly,
  siPostgresql,
  siPostman,
  siPython,
  siR,
  siReact,
  siScikitlearn,
  siSqlite,
  siStreamlit,
  siTailwindcss,
  siTiktok,
  siTypescript,
  siVercel,
  siYoutube,
  type SimpleIcon,
} from "simple-icons";
import type { ReactNode } from "react";

import LogoLoop, { type LogoItem } from "@/components/reactbits/LogoLoop";
import { Icon } from "@/components/shared/Icon";
import { SectionHeading } from "@/components/shared/decor";
import { LAYOUT } from "@/lib/constants";

/**
 * Skills as four areas, not a wall of vendor marks. Each area states the
 * work in plain language, lists the skills behind it, and ends with a loop of
 * the tools used to do it. The icons are drawn from simple-icons path data, so
 * no icon font ships; the loop pauses on hover and the whole strip stops under
 * reduced motion. LinkedIn has no simple-icons entry, so it uses the Phosphor
 * mark the rest of the site already ships.
 */
type Tool = { label: string; icon?: SimpleIcon; node?: ReactNode };

type Area = {
  id: string;
  label: string;
  description: string;
  skills: string[];
  tools: Tool[];
  speed: number;
};

const AREAS: Area[] = [
  {
    id: "ai",
    label: "AI engineering",
    description:
      "LLM apps, agents, and local models: an image enhancer wired to several providers, a speaker-aware transcriber, and a Telegram agent that sorts citizen reports.",
    skills: ["LLM apps", "AI agents", "RAG", "Prompt design", "Local models", "Evaluation"],
    speed: 34,
    tools: [
      { label: "Claude", icon: siClaude },
      { label: "Gemini", icon: siGooglegemini },
      { label: "DeepSeek", icon: siDeepseek },
      { label: "Hugging Face", icon: siHuggingface },
      { label: "Ollama", icon: siOllama },
      { label: "LangChain", icon: siLangchain },
      { label: "Python", icon: siPython },
      { label: "Jupyter", icon: siJupyter },
    ],
  },
  {
    id: "data",
    label: "Data and analysis",
    description:
      "SQL, dashboards, and machine learning. I clean the data, choose the chart, and write the readout that makes it usable by someone who will not open the notebook.",
    skills: ["SQL", "Python", "Machine learning", "Data visualization", "Experiment design", "Analytics"],
    speed: 40,
    tools: [
      { label: "Python", icon: siPython },
      { label: "MySQL", icon: siMysql },
      { label: "PostgreSQL", icon: siPostgresql },
      { label: "SQLite", icon: siSqlite },
      { label: "Pandas", icon: siPandas },
      { label: "NumPy", icon: siNumpy },
      { label: "scikit-learn", icon: siScikitlearn },
      { label: "Plotly", icon: siPlotly },
      { label: "Streamlit", icon: siStreamlit },
      { label: "R", icon: siR },
      { label: "Colab", icon: siGooglecolab },
      { label: "Google Sheets", icon: siGooglesheets },
    ],
  },
  {
    id: "build",
    label: "Build and ship",
    description:
      "The product around the model: typed interfaces, server-rendered pages, and a deploy that stays up. Every case study on this site shipped through this stack.",
    skills: ["TypeScript", "Next.js", "React", "Node.js", "APIs", "Docker", "CI"],
    speed: 44,
    tools: [
      { label: "Next.js", icon: siNextdotjs },
      { label: "TypeScript", icon: siTypescript },
      { label: "React", icon: siReact },
      { label: "Tailwind CSS", icon: siTailwindcss },
      { label: "Node.js", icon: siNodedotjs },
      { label: "Docker", icon: siDocker },
      { label: "Git", icon: siGit },
      { label: "GitHub", icon: siGithub },
      { label: "Vercel", icon: siVercel },
      { label: "Postman", icon: siPostman },
    ],
  },
  {
    id: "content",
    label: "Content and social media",
    description:
      "The calendar, the copy, and the edit, then the numbers that say whether it worked. I ran Instagram and TikTok for campus events, with engagement up 20% across the run.",
    skills: [
      "Copywriting",
      "Social strategy",
      "SEO",
      "Video editing",
      "Analytics",
      "Community",
    ],
    speed: 38,
    tools: [
      { label: "Instagram", icon: siInstagram },
      { label: "TikTok", icon: siTiktok },
      { label: "YouTube", icon: siYoutube },
      { label: "LinkedIn", node: <Icon name="LinkedinLogo" size={24} /> },
      { label: "Buffer", icon: siBuffer },
      { label: "Notion", icon: siNotion },
      { label: "DaVinci Resolve", icon: siDavinciresolve },
      { label: "Google Analytics", icon: siGoogleanalytics },
    ],
  },
];

const toolGlyph = (tool: Tool) =>
  tool.icon ? (
    <svg viewBox="0 0 24 24" className="size-6 fill-current" aria-hidden="true">
      <path d={tool.icon.path} />
    </svg>
  ) : (
    tool.node
  );

const toolLogo = (tool: Tool): LogoItem => ({ node: toolGlyph(tool), title: tool.label });

export function SkillsSection() {
  return (
    <section id="skills" className={`${LAYOUT.section} border-t border-line`}>
      <div className={LAYOUT.container}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Skills">The four areas I work in.</SectionHeading>
          <p className="max-w-[38ch] text-sm text-ink-muted md:text-right">
            Each area is what I do; the rail under it is what I reach for to do it.
          </p>
        </div>

        <div className="mt-10">
          {AREAS.map((area, index) => (
            <article
              key={area.id}
              className="grid gap-6 border-t border-line py-8 md:grid-cols-[minmax(0,23rem)_1fr] md:items-center md:gap-12 md:py-10"
            >
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="num text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-2xl md:text-[1.7rem]">{area.label}</h3>
                </div>
                <p className="mt-3 max-w-[44ch] text-sm leading-6 text-ink-muted">{area.description}</p>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {area.skills.map((skill) => (
                    <li
                      key={skill}
                      className="border border-line bg-paper-raised px-2.5 py-1 text-xs text-ink"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="min-w-0">
                {/* A phone gets every tool at once, bright and legible, rather
                    than the marquee's fade leaving one faint mark in a tall
                    empty strip. The loop returns from md, where it has room. */}
                <ul
                  aria-hidden
                  className="flex flex-wrap items-center gap-x-4 gap-y-3 text-ink md:hidden"
                >
                  {area.tools.map((tool) => (
                    <li key={tool.label} className="grid size-6 place-items-center">
                      {toolGlyph(tool)}
                    </li>
                  ))}
                </ul>
                <div className="hidden md:block">
                  <LogoLoop
                    logos={area.tools.map(toolLogo)}
                    ariaLabel={`${area.label} tools`}
                    speed={area.speed}
                    logoHeight={26}
                    gap={38}
                    labels="hover"
                    scaleOnHover
                    fadeOut
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
