"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import BrandMark from "../components/BrandMark";
import CinematicHeroSequence from "../components/CinematicHeroSequence";
import ScaleWorkbench from "../components/ScaleWorkbench";
import ExperienceBoundary from "../components/ExperienceBoundary";
import { portfolioCopy, type Language } from "../content/portfolio";

type Theme = "light" | "dark";

const SystemTopology = dynamic(() => import("../components/SystemTopology"), {
  ssr: false,
  loading: () => <div className="topology-stage min-h-[520px] rounded-[1.75rem] border border-[color:var(--line)]" />,
});

const accentStyles = {
  cyan: "case-accent-cyan",
  amber: "case-accent-amber",
  green: "case-accent-green",
} as const;

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro: string;
}) {
  return (
    <Reveal className="grid gap-6 lg:grid-cols-[0.8fr_1.45fr] lg:items-end">
      <p className="section-eyebrow">{eyebrow}</p>
      <div>
        <h2 className="section-title">{title}</h2>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[color:var(--ink-muted)]">{intro}</p>
      </div>
    </Reveal>
  );
}

function LinkedInMark() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="8" cy="9" r="0.8" fill="currentColor" stroke="none" />
      <path d="M8 12v5M12 17v-5M12 14.2c.7-1.5 4-2 4 1V17" />
    </svg>
  );
}

export default function HomePage() {
  const [language, setLanguage] = useState<Language>("es");
  const [theme, setTheme] = useState<Theme>("dark");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const t = portfolioCopy[language];
  const operatingPrinciples =
    language === "es"
      ? [
          "Contexto antes que código",
          "Límites explícitos",
          "Operación observable",
          "Ownership de extremo a extremo",
          "Personas dentro del sistema",
        ]
      : [
          "Context before code",
          "Explicit boundaries",
          "Observable operations",
          "End-to-end ownership",
          "People inside the system",
        ];
  const featuredProject = t.work.projects[0];
  const compactProjects = t.work.projects.slice(1);

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem("portfolio-language");
    if (savedLanguage === "es" || savedLanguage === "en") {
      setLanguage(savedLanguage);
      document.documentElement.lang = savedLanguage;
      return;
    }
    document.documentElement.lang = "es";
    window.localStorage.setItem("portfolio-language", "es");
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const savedTheme = window.localStorage.getItem("portfolio-theme");
    const initialTheme: Theme =
      savedTheme === "light" || savedTheme === "dark"
        ? savedTheme
        : media.matches
          ? "light"
          : "dark";

    root.dataset.theme = initialTheme;
    root.style.colorScheme = initialTheme;
    setTheme(initialTheme);

    const handleSystemTheme = (event: MediaQueryListEvent) => {
      if (window.localStorage.getItem("portfolio-theme")) {
        return;
      }
      const systemTheme: Theme = event.matches ? "light" : "dark";
      root.dataset.theme = systemTheme;
      root.style.colorScheme = systemTheme;
      setTheme(systemTheme);
    };

    media.addEventListener("change", handleSystemTheme);
    return () => media.removeEventListener("change", handleSystemTheme);
  }, []);

  const handleLanguageChange = (nextLanguage: Language) => {
    setLanguage(nextLanguage);
    document.documentElement.lang = nextLanguage;
    window.localStorage.setItem("portfolio-language", nextLanguage);
  };

  const handleThemeChange = (nextTheme: Theme) => {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    document.documentElement.style.colorScheme = nextTheme;
    window.localStorage.setItem("portfolio-theme", nextTheme);
  };

  return (
    <main className="min-h-screen bg-[color:var(--page)] text-[color:var(--ink-main)]">
      <CinematicHeroSequence
        language={language}
        theme={theme}
        onLanguageChange={handleLanguageChange}
        onThemeChange={handleThemeChange}
      />

      <div id="portfolio-content" className="portfolio-surface relative">
        <nav className="site-nav sticky top-0 z-50 border-b backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
            <a href="#portfolio-content" className="group flex items-center gap-3" aria-label="Nahuel Rotela, home">
              <span className="brand-symbol" aria-hidden="true">
                <BrandMark className="h-full w-full" />
              </span>
              <span className="brand-divider hidden sm:block" aria-hidden="true" />
              <span className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--ink-main)] sm:inline">
                Nahuel Rotela
              </span>
            </a>

            <div className="hidden items-center gap-7 text-[11px] uppercase tracking-[0.14em] text-[color:var(--ink-faint)] lg:flex">
              <a className="nav-link" href="#work">{t.nav.work}</a>
              <a className="nav-link" href="#scale">{t.nav.scale}</a>
              <a className="nav-link" href="#experience">{t.nav.experience}</a>
              <a className="nav-link" href="#about">{t.nav.about}</a>
              <a className="nav-link" href="#contact">{t.nav.contact}</a>
            </div>

            <div className="flex items-center gap-2">
              <div className="nav-controls flex items-center rounded-full border p-1">
                {(["es", "en"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleLanguageChange(option)}
                    className={`rounded-full px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.13em] transition sm:px-3 ${
                      language === option ? "theme-toggle-active" : "text-[color:var(--ink-faint)] hover:text-[color:var(--ink-strong)]"
                    }`}
                    aria-pressed={language === option}
                  >
                    {option}
                  </button>
                ))}
                <span className="mx-1 h-4 w-px bg-[color:var(--line)]" />
                <button
                  type="button"
                  onClick={() => handleThemeChange(theme === "dark" ? "light" : "dark")}
                  className="grid h-7 w-7 place-items-center rounded-full text-[color:var(--ink-faint)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--ink-strong)]"
                  aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
                >
                  {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMobileNavOpen((isOpen) => !isOpen)}
                className="mobile-menu-trigger grid h-9 w-9 place-items-center rounded-full border border-[color:var(--line)] text-[color:var(--ink-main)] lg:hidden"
                aria-label={
                  mobileNavOpen
                    ? language === "es" ? "Cerrar navegación" : "Close navigation"
                    : language === "es" ? "Abrir navegación" : "Open navigation"
                }
                aria-expanded={mobileNavOpen}
              >
                {mobileNavOpen ? <X size={15} /> : <Menu size={15} />}
              </button>
            </div>
          </div>

          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mobile-nav-panel overflow-hidden border-t border-[color:var(--line)] lg:hidden"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-[color:var(--line)] px-5 py-px sm:px-8">
                {[
                  ["#work", t.nav.work],
                  ["#scale", t.nav.scale],
                  ["#experience", t.nav.experience],
                  ["#about", t.nav.about],
                  ["#contact", t.nav.contact],
                ].map(([href, label], index) => (
                  <a
                    key={href}
                    href={href}
                    onClick={() => setMobileNavOpen(false)}
                    className={`bg-[color:var(--page)] px-4 py-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[color:var(--ink-muted)] ${
                      index === 4 ? "col-span-2 text-center" : ""
                    }`}
                  >
                    {label}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </nav>

        <section className="identity-section relative w-full overflow-hidden pb-20 pt-16 md:pb-36 md:pt-32">
          <div className="identity-orbit" aria-hidden="true" />
          <div className="identity-content relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1.55fr_0.65fr] lg:items-end lg:gap-16">
            <Reveal>
              <p className="section-eyebrow">{t.identity.eyebrow}</p>
              <h1 className="theme-copy-strong mt-6 max-w-5xl text-[clamp(2.7rem,11.2vw,3.5rem)] font-medium leading-[0.94] tracking-[-0.06em] text-white/95 md:mt-8 md:text-[clamp(3rem,7vw,7.8rem)] md:leading-[0.91]">
                {t.identity.title}
              </h1>
              <p className="theme-copy-muted mt-6 max-w-3xl text-base leading-relaxed text-white/55 md:mt-9 md:text-xl">
                {t.identity.summary}
              </p>
              <div className="mt-8 flex flex-wrap gap-3 md:mt-10">
                <a href="#work" className="primary-button">
                  {t.identity.primaryCta}
                  <ArrowDownRight size={15} aria-hidden="true" />
                </a>
                <a href="#contact" className="secondary-button">
                  {t.identity.secondaryCta}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="lg:pb-2">
              <div className="theme-line border-l border-white/10 pl-6">
                <p className="theme-accent text-[11px] uppercase tracking-[0.18em] text-cyan-200/65">{t.identity.signalLabel}</p>
                <div className="mt-5 space-y-4">
                  {t.identity.signals.map((signal, index) => (
                    <div key={signal} className="theme-copy-main flex items-start gap-3 text-sm text-white/66">
                      <span className="theme-copy-faint mt-0.5 font-mono text-[11px] text-white/25">0{index + 1}</span>
                      <span>{signal}</span>
                    </div>
                  ))}
                </div>
                <div className="theme-copy-faint mt-8 flex items-center gap-2 text-xs text-white/38">
                  <MapPin size={14} className="theme-accent text-cyan-200/60" aria-hidden="true" />
                  {t.identity.availability}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <div className="system-marquee border-y border-[color:var(--line)]" aria-label={language === "es" ? "Principios de trabajo" : "Working principles"}>
          <div className="system-marquee-track">
            {[...operatingPrinciples, ...operatingPrinciples].map((principle, index) => (
              <span key={`${principle}-${index}`}>
                <i>{String((index % operatingPrinciples.length) + 1).padStart(2, "0")}</i>
                {principle}
              </span>
            ))}
          </div>
        </div>

        <section id="work" className="section-shell border-t border-[color:var(--line)]">
          <SectionHeading eyebrow={t.work.eyebrow} title={t.work.title} intro={t.work.intro} />

          <div className="mt-16 space-y-5">
            <Reveal>
              <article className="case-study case-study-featured group relative overflow-hidden rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-6 sm:p-8 lg:p-10">
                <div className="case-study-glow" aria-hidden="true" />
                <div className="relative grid gap-10 lg:grid-cols-[0.72fr_1.28fr]">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="theme-copy-faint font-mono text-xs text-white/32">{featuredProject.index} / 03</span>
                      <span className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.13em] ${accentStyles[featuredProject.accent]}`}>
                        {t.work.confidential}
                      </span>
                    </div>
                    <h3 className="theme-copy-strong mt-10 text-3xl font-medium leading-tight tracking-[-0.035em] text-white/92 sm:text-4xl">
                      {featuredProject.title}
                    </h3>
                    <p className="theme-copy-faint mt-3 text-sm leading-relaxed text-white/42">{featuredProject.subtitle}</p>
                    <div className="theme-line mt-7 border-l border-white/10 pl-4">
                      <p className="micro-label">{t.work.role}</p>
                      <p className="theme-copy-main mt-2 text-sm leading-relaxed text-white/68">{featuredProject.role}</p>
                    </div>
                  </div>

                  <div className="grid gap-7 md:grid-cols-2">
                    <div>
                      <p className="micro-label">{t.work.challenge}</p>
                      <p className="theme-copy-muted mt-3 text-sm leading-relaxed text-white/55">{featuredProject.challenge}</p>
                    </div>
                    <div>
                      <p className="micro-label">{t.work.contribution}</p>
                      <p className="theme-copy-main mt-3 text-sm leading-relaxed text-white/72">{featuredProject.contribution}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="micro-label">{t.work.stack}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {featuredProject.tags.map((tag) => <span key={tag} className="tech-pill">{tag}</span>)}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>

            <div className="grid gap-5 lg:grid-cols-2">
              {compactProjects.map((project, projectIndex) => (
                <Reveal key={project.index} delay={projectIndex * 0.06}>
                  <article className="case-study compact-case group relative h-full overflow-hidden rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-6 sm:p-8">
                    <div className="case-study-glow" aria-hidden="true" />
                    <div className="relative flex h-full flex-col">
                      <div className="flex items-center justify-between">
                        <span className="theme-copy-faint font-mono text-xs text-white/32">{project.index} / 03</span>
                        <span className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.13em] ${accentStyles[project.accent]}`}>
                          {t.work.confidential}
                        </span>
                      </div>
                      <h3 className="theme-copy-strong mt-8 text-2xl font-medium leading-tight tracking-[-0.03em] text-white/92 sm:text-3xl">
                        {project.title}
                      </h3>
                      <p className="theme-copy-faint mt-2 text-sm leading-relaxed text-white/42">{project.subtitle}</p>
                      <p className="micro-label mt-7">{t.work.contribution}</p>
                      <p className="theme-copy-muted mt-2 text-sm leading-relaxed text-white/58">{project.contribution}</p>
                      <div className="mt-auto flex flex-wrap gap-2 pt-7">
                        {project.tags.map((tag) => <span key={tag} className="tech-pill">{tag}</span>)}
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="scale" className="scale-section section-shell border-t border-[color:var(--line)]">
          <SectionHeading eyebrow={t.scale.eyebrow} title={t.scale.title} intro={t.scale.intro} />
          <Reveal delay={0.08} className="mt-14">
            <ScaleWorkbench
              phases={t.scale.phases}
              representativeLabel={t.scale.representativeLabel}
              language={language}
              theme={theme}
            />
          </Reveal>
          <Reveal delay={0.1} className="scale-closing">
            <p>{t.scale.closing}</p>
            <a href="#topology">
              {t.scale.ctaLabel}
              <ArrowDownRight size={15} aria-hidden="true" />
            </a>
          </Reveal>
        </section>

        <section id="topology" className="section-shell border-t border-[color:var(--line)]">
          <div className="grid gap-8 lg:grid-cols-[0.68fr_1.32fr] lg:items-end">
            <Reveal>
              <p className="section-eyebrow">{t.topology.eyebrow}</p>
              <h2 className="mt-6 text-4xl font-medium leading-[1.02] tracking-[-0.045em] text-[color:var(--ink-strong)] sm:text-5xl">
                {t.topology.title}
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="max-w-2xl text-base leading-relaxed text-[color:var(--ink-muted)]">{t.topology.body}</p>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="mt-12">
            <ExperienceBoundary fallback={<div className="grid gap-3 sm:grid-cols-2">{t.topology.nodes.map(node => <article key={node.label} className="border border-[color:var(--line)] rounded-xl p-5"><h3 className="text-xl">{node.label}</h3><p className="mt-2">{node.summary}</p><ul className="mt-3 list-disc pl-5">{node.practices.map(practice => <li key={practice}>{practice}</li>)}</ul></article>)}</div>}>
            <SystemTopology
              nodes={t.topology.nodes}
              hint={t.topology.hint}
              selectedLabel={t.topology.selectedLabel}
              practicesLabel={t.topology.practicesLabel}
              routeLabel={t.topology.routeLabel}
              previousLabel={t.topology.previousLabel}
              nextLabel={t.topology.nextLabel}
              recenterLabel={t.topology.recenterLabel}
              theme={theme}
            />
            </ExperienceBoundary>
          </Reveal>
        </section>

        <section id="experience" className="section-shell border-t border-[color:var(--line)]">
          <SectionHeading
            eyebrow={t.experience.eyebrow}
            title={t.experience.title}
            intro={t.experience.intro}
          />

          <div className="relative mt-16">
            <div className="absolute bottom-0 left-[19px] top-0 w-px bg-[color:var(--line)] md:left-[151px]" aria-hidden="true" />
            {t.experience.items.map((item, index) => (
              <Reveal key={item.company} delay={index * 0.06}>
                <article className="relative grid gap-5 pb-14 pl-14 md:grid-cols-[120px_1fr] md:gap-10 md:pl-0">
                  <span className="theme-accent font-mono text-[11px] uppercase tracking-[0.13em] text-cyan-200/55 md:pt-1">
                    {item.stage}
                  </span>
                  <span className="absolute left-[14px] top-0 h-[11px] w-[11px] rounded-full border-2 border-[color:var(--page)] bg-[color:var(--accent)] shadow-[0_0_18px_rgba(103,232,249,0.42)] md:left-[146px]" />
                  <div className="experience-card rounded-2xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-6 sm:p-8">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="theme-copy-strong text-xl font-medium tracking-tight text-white/90">{item.role}</h3>
                        <p className="theme-copy-muted mt-1 text-sm text-white/50">{item.company}</p>
                      </div>
                      <span className="theme-copy-faint text-xs text-white/30">{item.location}</span>
                    </div>
                    <p className="theme-copy-muted mt-6 max-w-3xl text-sm leading-relaxed text-white/55">{item.description}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {item.tags.map((tag) => <span key={tag} className="tech-pill">{tag}</span>)}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal className="stack-breadth mt-6">
            <div className="stack-breadth-head">
              <p className="section-eyebrow">{t.stackBreadth.eyebrow}</p>
              <div>
                <h3>{t.stackBreadth.title}</h3>
                <p>{t.stackBreadth.intro}</p>
              </div>
            </div>
            <div className="stack-breadth-grid">
              {t.stackBreadth.groups.map((group) => (
                <article key={group.number} className="stack-domain">
                  <span className="stack-domain-index">{group.number}</span>
                  <div>
                    <h4>{group.name}</h4>
                    <p>{group.description}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <span key={item} className="tech-pill">{item}</span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <p className="stack-breadth-note">{t.stackBreadth.note}</p>
          </Reveal>
        </section>

        <section id="ai-workflow" className="section-shell border-t border-[color:var(--line)]">
          <div className="ai-panel ai-panel-compact relative overflow-hidden rounded-[2.4rem] border border-[color:var(--line)] p-7 sm:p-9 lg:p-10">
            <div className="ai-grid" aria-hidden="true" />
            <div className="relative grid gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-center">
              <Reveal>
                <div className="flex items-center gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[color:var(--line)] bg-[color:var(--accent-soft)]">
                    <Sparkles size={15} className="text-[color:var(--accent)]" aria-hidden="true" />
                  </div>
                  <p className="section-eyebrow">{t.ai.eyebrow}</p>
                </div>
                <h2 className="theme-copy-strong mt-6 text-3xl font-medium leading-[1.02] tracking-[-0.045em] text-white/92 sm:text-4xl">
                  {t.ai.title}
                </h2>
                <p className="theme-copy-muted mt-5 max-w-xl text-sm leading-relaxed text-white/54">{t.ai.body}</p>
                <blockquote className="theme-line theme-copy-main mt-6 border-l border-cyan-200/30 pl-5 text-sm italic leading-relaxed text-cyan-50/68">
                  “{t.ai.quote}”
                </blockquote>
                <div className="ai-method-card">
                  <span>{t.ai.method.label}</span>
                  <h3>{t.ai.method.title}</h3>
                  <p>{t.ai.method.body}</p>
                </div>
              </Reveal>

              <div>
                <ol className="ai-sdd-flow" aria-label={t.ai.method.label}>
                  {t.ai.method.flow.map((phase, index) => (
                    <li key={phase}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <strong>{phase}</strong>
                    </li>
                  ))}
                </ol>
                <div className="grid gap-3 sm:grid-cols-2">
                  {t.ai.steps.map(([number, title, description], index) => (
                    <Reveal key={number} delay={index * 0.06}>
                      <div className="grid h-full grid-cols-[32px_1fr] gap-3 rounded-2xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-4 backdrop-blur-sm">
                        <span className="theme-accent font-mono text-[11px] text-cyan-200/55">{number}</span>
                        <div>
                          <h3 className="theme-copy-strong text-sm font-medium text-white/82">{title}</h3>
                          <p className="theme-copy-faint mt-1.5 text-xs leading-relaxed text-white/42">{description}</p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {t.ai.tools.map((tool) => <span key={tool} className="tech-pill">{tool}</span>)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="section-shell border-t border-[color:var(--line)]">
          <div className="about-layout grid gap-10 lg:grid-cols-[0.68fr_1.32fr] lg:items-start">
            <Reveal>
              <p className="section-eyebrow">{t.about.eyebrow}</p>
              <div className="about-route mt-9">
                {t.about.chapters.map(([number, place, chapter]) => (
                  <div key={number} className="about-route-stop">
                    <span>{number}</span>
                    <div>
                      <p>{place}</p>
                      <small>{chapter}</small>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="about-title max-w-4xl text-[color:var(--ink-strong)]">{t.about.title}</h2>
              <div className="about-copy-grid mt-10">
                {t.about.paragraphs.map((paragraph, index) => (
                  <div key={paragraph} className="about-copy-block">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <p>{paragraph}</p>
                  </div>
                ))}
              </div>
              <p className="about-closing mt-10 max-w-3xl text-2xl font-medium leading-snug tracking-[-0.025em] text-[color:var(--ink-strong)]">
                {t.about.closing}
              </p>
            </Reveal>
          </div>
        </section>

        <section id="contact" className="section-shell border-t border-[color:var(--line)]">
          <Reveal>
            <div className="contact-panel relative overflow-hidden rounded-[2.4rem] border border-[color:var(--line)] px-6 py-16 text-center sm:px-10 md:py-24">
              <p className="section-eyebrow">{t.contact.eyebrow}</p>
              <h2 className="theme-copy-strong mx-auto mt-7 max-w-4xl text-4xl font-medium leading-[0.98] tracking-[-0.05em] text-white/94 sm:text-6xl md:text-7xl">
                {t.contact.title}
              </h2>
              <p className="theme-copy-muted mx-auto mt-7 max-w-2xl text-base leading-relaxed text-white/52">{t.contact.body}</p>
              <div className="contact-actions mx-auto mt-10">
                <a
                  href="mailto:nahuelmatiasrotela@gmail.com"
                  className="contact-action contact-action-primary"
                >
                  <Mail size={17} aria-hidden="true" />
                  <span>
                    <small>{t.contact.emailLabel}</small>
                    nahuelmatiasrotela@gmail.com
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a
                  href="https://www.linkedin.com/in/nahuelrotela"
                  target="_blank"
                  rel="noreferrer"
                  className="contact-action"
                >
                  <LinkedInMark />
                  <span>
                    <small>{t.contact.linkedinLabel}</small>
                    /in/nahuelrotela
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a
                  href="https://wa.me/34651361586"
                  target="_blank"
                  rel="noreferrer"
                  className="contact-action"
                  aria-label={`${t.contact.whatsappLabel}: +34 651 36 15 86`}
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  <span>
                    <small>{t.contact.whatsappLabel}</small>
                    +34 651 36 15 86
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a
                  href={
                    language === "es"
                      ? "/cv/Nahuel_Rotela_CV_ES_2026.pdf"
                      : "/cv/Nahuel_Rotela_CV_EN_2026.pdf"
                  }
                  download
                  className="contact-action"
                >
                  <Download size={17} aria-hidden="true" />
                  <span>
                    <small>PDF · 2026</small>
                    {t.contact.cvLabel}
                  </span>
                  <ArrowDownRight size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="contact-meta">
                <p>{t.contact.location}</p>
                <span aria-hidden="true" />
                <p>{t.contact.note}</p>
              </div>
            </div>
          </Reveal>
        </section>

        <footer className="border-t border-[color:var(--line)]">
          <div className="theme-copy-faint mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-[11px] uppercase tracking-[0.13em] text-white/28 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <span>{t.footer}</span>
            <span>Next.js · TypeScript · Three.js · Framer Motion</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
