import BrandMark from "./BrandMark";
import ThemeToggle from "./ThemeToggle";
import AccessibleTopology from "./AccessibleTopology";
import EngineeringLab from "./EngineeringLab";
import DayLog from "./DayLog";
import ProductScale from "./ProductScale";
import ExperienceBoundary from "./ExperienceBoundary";
import { portfolioCopy, type Language } from "../content/portfolio";

const localized = {
  es: {
    role: "AI-enabled Software Engineer · Tech Lead hands-on",
    headline: ["Del problema", "al sistema.", "Del sistema", "al producto."],
    intro: "Construyo productos empresariales, motores de cálculo y sistemas distribuidos. Lidero equipos y aplico IA con especificaciones verificables, pruebas y responsabilidad sobre producción.",
    work: "Ver proyectos", workflow: "Mi método con IA", cv: "CV en español", contact: "Contacto",
    labels: ["Equipo a mi cargo", "Code reviews / semana", "Tech Lead desde"],
    visual: "Contexto → diseño → ejecución → evidencia",
    cases: "Decisiones de ingeniería y resultados",
    caseTitle: "Compensaciones a escala",
    caseText: "Ownership de un módulo de simulaciones: fórmulas, dependencias, grillas, búsquedas avanzadas, cargas, colas y exportaciones consistentes.",
    caseDetails: [
      ["Motor de fórmulas", "Traducir reglas de negocio y escenarios en cálculos reproducibles, con resultados coherentes entre interfaz, API y exportación."],
      ["Búsqueda y datos", "Rediseñé filtros históricos para consultar el dataset sin cargarlo completo. Verifiqué en producción la desaparición de los errores HTTP 500 al abrir los filtros."],
      ["Operación y entrega", "BullMQ, Redis, workers y SQL optimizado para sacar los procesos intensivos del ciclo HTTP y seguir su progreso."],
    ],
    caseExtra: "Aplicación de IA: especificaciones de comportamiento, agentes y MCP con revisión humana y regresiones antes de entregar.",
    demo: "Explorar el ejemplo interactivo", stack: "Tecnologías aplicadas",
    aiTitle: "De la intención a la evidencia.",
    aiIntro: "Mi flujo de AI Engineering conecta discovery, especificaciones vivas (SDD), agentes y validación. Cada cambio tiene criterios explícitos y revisión humana antes de llegar a producción.",
    aiNote: "Codex · MCP · AGENTS.md · skills reutilizables · SDD · CI/CD",
    scaleTitle: "Productos que siguen respondiendo bajo carga.",
    scaleIntro: "Cálculos, filtros, workers y archivos masivos como partes de una experiencia de producto. Explora las cuatro etapas representativas.",
    topologyTitle: "Una solicitud, de principio a fin.",
    education: "Henry · Bootcamp Full Stack Web Development · Feb–Jul 2023",
    previousRole: "Desarrollador Full Stack", previousPeriod: "Nov 2024 – May 2025",
    previousDescription: "APIs, consultas SQL, lógica de negocio, Angular/TypeScript, optimización de procesos e incidencias de producción.",
    skip: "Saltar al contenido", availability: "Tarragona, España · Remoto / híbrido · Inglés B2",
    credit: "Imagen editorial ilustrativa generada con IA",
  },
  en: {
    role: "AI-enabled Software Engineer · Hands-on Tech Lead",
    headline: ["From problem", "to system.", "From system", "to product."],
    intro: "I build enterprise products, calculation engines and distributed systems. I lead teams and apply AI with verifiable specifications, testing and production ownership.",
    work: "Explore projects", workflow: "My AI workflow", cv: "English CV", contact: "Contact",
    labels: ["Developers I lead", "Code reviews / week", "Tech Lead since"],
    visual: "Context → design → implementation → evidence",
    cases: "Engineering decisions and outcomes",
    caseTitle: "Compensation at scale",
    caseText: "Owned a simulation module across formulas, dependencies, grids, advanced search, uploads, queues and consistent exports.",
    caseDetails: [
      ["Formula engine", "Translate business rules and scenarios into reproducible calculations, with consistent results across the UI, API and exports."],
      ["Search and data", "Redesigned historical filters to query the dataset without bulk loading. Verified in production that opening filters no longer caused HTTP 500 errors."],
      ["Operations and delivery", "BullMQ, Redis, workers and optimized SQL move intensive processing outside the HTTP cycle and make progress visible."],
    ],
    caseExtra: "Applied AI: behavior specifications, agents and MCP with human review and regression tests before delivery.",
    demo: "Explore the interactive example", stack: "Applied technologies",
    aiTitle: "From intent to evidence.",
    aiIntro: "My AI Engineering workflow connects discovery, living specifications (SDD), agents and validation. Each change has explicit criteria and human review before reaching production.",
    aiNote: "Codex · MCP · AGENTS.md · reusable skills · SDD · CI/CD",
    scaleTitle: "Products that stay responsive under load.",
    scaleIntro: "Calculations, filters, workers and large files as parts of a product experience. Explore four representative stages.",
    topologyTitle: "One request, from end to end.",
    education: "Henry · Full Stack Web Development Bootcamp · Feb–Jul 2023",
    previousRole: "Full Stack Developer", previousPeriod: "Nov 2024 – May 2025",
    previousDescription: "APIs, SQL queries, business logic, Angular/TypeScript, process optimization and production incidents.",
    skip: "Skip to content", availability: "Tarragona, Spain · Remote / hybrid · English B2",
    credit: "AI-generated illustrative editorial image",
  },
} as const;

const cvPath = (lang: Language) => `/cv/Nahuel_Rotela_CV_${lang.toUpperCase()}_2026.pdf`;

export default function Portfolio({ language }: { language: Language }) {
  const t = portfolioCopy[language];
  const c = localized[language];
  const es = language === "es";
  return (
    <>
      <a className="skip-link" href="#work">{c.skip}</a>
      <header className="site-header">
        <div className="nav-wrap">
          <a className="brand" href="#top" aria-label="Nahuel Rotela"><BrandMark/><span>Nahuel Rotela</span></a>
          <nav aria-label={es ? "Navegación principal" : "Main navigation"}>
            <a href="#work">{t.nav.work}</a><a href="#ai-workflow">AI Engineering</a><a href="#experience">{t.nav.experience}</a><a href="#contact">{c.contact}</a>
          </nav>
          <div className="nav-tools">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Language links also work without JavaScript. */}
            <a href="/es?lang=es" lang="es" hrefLang="es" aria-current={es ? "page" : undefined}>ES</a>
            <a href="/en?lang=en" lang="en" hrefLang="en" aria-current={!es ? "page" : undefined}>EN</a><ThemeToggle language={language}/>
          </div>
        </div>
        <nav className="mobile-nav" aria-label={es ? "Accesos rápidos" : "Quick links"}><a href="#work">{t.nav.work}</a><a href="#ai-workflow">AI Engineering</a><a href="#experience">{t.nav.experience}</a><a href="#contact">{c.contact}</a></nav>
      </header>
      <main id="top">
        <section className="hero shell entrance-hero" aria-labelledby="main-title">
          <div className="entrance-heading"><p className="eyebrow">{es?"NAHUEL MATÍAS ROTELA / ELEGÍ TU EXPERIENCIA":"NAHUEL MATÍAS ROTELA / CHOOSE YOUR EXPERIENCE"}</p><p className="entrance-caption">{es?"Dos formas de conocer mi trabajo. La misma ingeniería.":"Two ways to explore my work. The same engineering."}</p></div>
          <div className="mobile-direct-entry"><a href="#work">{es?"Portfolio clásico":"Classic portfolio"} ↘</a><a href={cvPath(language)} download>{es?"CV (PDF)":"CV (PDF)"} ↓</a></div>
          <div className="hero-main">
            <div className="hero-text">
              <span className="entrance-mode">02 / {es?"Modo clásico":"Classic mode"}</span>
              <p className="eyebrow hero-role">{c.role}</p>
              <h1 id="main-title">{c.headline.slice(0, 2).join(" ")}<br/><span>{c.headline.slice(2).join(" ")}</span></h1>
              <p className="hero-intro">{c.intro}</p>
              <div className="hero-actions"><a className="button primary" href="#work">{es?"Ver portfolio clásico":"View classic portfolio"} <span>↘</span></a><a className="button secondary" href="#ai-workflow">{c.workflow}</a><a className="cv-link" href={cvPath(language)} download>{c.cv} ↓</a></div>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Direct navigation also works without JavaScript. */}
              <a className="mobile-quest-link" href={es ? "/es/quest" : "/en/quest"}>{es ? "Jugar Developer Quest" : "Play Developer Quest"} →</a>
              <p className="hero-location"><span aria-hidden="true" className="location-dot"/>{c.availability}</p>
            </div>
            <figure className="quest-invitation">
              <div className="invitation-scene" aria-hidden="true">
                {/* eslint-disable @next/next/no-img-element */}
                <img className="invitation-room" src="/quest/studio-preview.webp" width={660} height={440} alt="" fetchPriority="high" decoding="async" />
                <img className="invitation-avatar" src="/quest/nahuel-avatar.webp" width={182} height={400} alt="" decoding="async" />
                {/* eslint-enable @next/next/no-img-element */}
                <span className="invitation-kicker"><i/> 01 / {es?"MODO INTERACTIVO":"INTERACTIVE MODE"}</span>
                <span className="invitation-coordinates">01 — STUDIO</span>
              </div>
              <figcaption>
                <h2 className="invitation-title">Developer Quest<span>.</span></h2>
                <p className="invitation-quote">{es ? "Un deploy en peligro. Un equipo. Y un gato que quiere aprobar el PR." : "A deploy in danger. A team. And a cat who wants to approve the PR."}</p>
                <p>{es ? "¿Tenés un par de minutos? Mirá la historia guiada por Sofi en Auto o jugala a tu ritmo. ¿Venís por el CV? No hace falta vencer a un jefe final." : "Only a couple of minutes? Watch Sofi guide the Auto story, or play at your own pace. Here for the CV? No boss fight required."}</p>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Direct navigation also works without JavaScript. */}
                <a className="quest-enter" href={es ? "/es/quest" : "/en/quest"}><span><small>{es ? "Experiencia opcional · 5 estaciones" : "Optional experience · 5 stations"}</small><strong>{es ? "Entrar al estudio" : "Enter the studio"}</strong></span><b aria-hidden="true">→</b></a>
                <small className="invitation-credit">{es ? "Avatar basado en mi aspecto real · arte generado con IA" : "Avatar based on my appearance · AI-generated artwork"}</small>
              </figcaption>
            </figure>
          </div>
          <div className="hero-facts">
            {["6–7", "3–4", "Jun 2025"].map((value, i) => <div key={c.labels[i]}><strong>{value}</strong><span>{c.labels[i]}</span></div>)}
            <a href="#work" className="fact-link">{es ? "Ver casos reales" : "See real cases"} <span>↘</span></a>
          </div>
        </section>
        <section id="work" className="section shell">
          <div className="section-heading"><span className="eyebrow">{es ? "Proyectos seleccionados" : "Selected work"}</span><h2>{c.cases}</h2><p>{t.work.intro}</p></div>
          <article id="case-01" className="featured-case">
            <div className="case-overview"><p className="eyebrow">{t.work.confidential} / 01</p><h3>{c.caseTitle}</h3><p>{c.caseText}</p><p className="case-role">{t.work.projects[0].role}</p><a className="button secondary" href="#ai-workflow">{c.demo} ↗</a></div>
            <div className="case-detail">
              {c.caseDetails.map(([title, detail], i) => <div key={title} className="case-decision"><span>{String(i + 1).padStart(2, "0")}</span><div><h4>{title}</h4><p>{detail}</p></div></div>)}
              <p className="case-ai">{c.caseExtra}</p><div className="tags">{t.work.projects[0].tags.map(item => <span key={item}>{item}</span>)}</div>
            </div>
          </article>
          <div className="case-pair">
            {t.work.projects.slice(1).map((project) => <article id={`case-${project.index}`} key={project.index} className="case-card">
              <p className="eyebrow">{t.work.confidential} / {project.index}</p><h3>{project.title}</h3><p className="case-role">{project.role}</p><p>{project.challenge}</p><p>{project.contribution}</p>
              {project.index === "02" && <p className="case-ai">{es ? "Validación de cambios con una suite de más de 2.000 pruebas automatizadas de esquemas y operaciones." : "Changes validated against a suite of over 2,000 automated schema and operations tests."}</p>}
              <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            </article>)}
          </div>
        </section>
        <section id="ai-workflow" className="section shell">
          <div className="section-heading"><span className="eyebrow">AI Engineering Workflow</span><h2>{c.aiTitle}</h2><p>{c.aiIntro}</p></div>
          <ExperienceBoundary fallback={<p>{t.ai.body} {t.ai.method.body}</p>}><EngineeringLab language={language}/></ExperienceBoundary>
          <p className="workflow-note">{c.aiNote}</p>
        </section>
        <section id="scale" className="section shell">
          <div className="section-heading"><span className="eyebrow">{es ? "Escala de producto" : "Product scale"}</span><h2>{c.scaleTitle}</h2><p>{c.scaleIntro}</p></div>
          <ExperienceBoundary fallback={<p>{t.scale.intro}</p>}><ProductScale language={language} phases={t.scale.phases}/></ExperienceBoundary>
        </section>
        <section id="topology" className="section shell">
          <div className="section-heading"><span className="eyebrow">{es ? "Arquitectura de sistemas" : "System architecture"}</span><h2>{c.topologyTitle}</h2><p>{t.topology.body}</p></div>
          <ExperienceBoundary fallback={<ul>{t.topology.nodes.map(node => <li key={node.label}>{node.label}: {node.summary}</li>)}</ul>}><AccessibleTopology nodes={t.topology.nodes} language={language}/></ExperienceBoundary>
        </section>
        <section id="experience" className="section shell">
          <div className="section-heading"><span className="eyebrow">{t.nav.experience}</span><h2>{t.experience.title}</h2><p>{t.experience.intro}</p></div>
          <div className="timeline">
            {t.experience.items.flatMap((item, index) => {
              const entry = <article className="timeline-entry" key={item.company}><p className="eyebrow">{item.stage}</p><div><h3>{item.role}</h3><p className="case-role">{item.company} · {item.location}</p><p>{item.description}</p><div className="tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div></article>;
              return index === 0 ? [entry, <article className="timeline-entry" key="previous"><p className="eyebrow">{c.previousPeriod}</p><div><h3>{c.previousRole}</h3><p className="case-role">Inspiration Factory</p><p>{c.previousDescription}</p></div></article>] : [entry];
            })}
          </div>
          <p className="education">{c.education}</p>
          <div className="stack-heading"><h3>{c.stack}</h3><p>{t.stackBreadth.intro}</p></div>
          <div className="stack-grid">{t.stackBreadth.groups.map(group => <article key={group.name}><h4>{group.name}</h4><p>{group.description}</p><div className="tags">{group.items.map(item => <span key={item}>{item}</span>)}</div></article>)}</div>
        </section>
        <section id="about" className="section shell about-section">
          <div className="section-heading"><span className="eyebrow">{t.nav.about}</span><h2>{t.about.title}</h2></div>
          <div className="story"><div className="story-route">{t.about.chapters.map(([number, place, title]) => <div key={number}><span>{number}</span><strong>{place}</strong><small>{title}</small></div>)}</div><div>{t.about.paragraphs.map(p => <p key={p}>{p}</p>)}<p className="story-quote">{t.about.closing}</p></div></div>
          <ExperienceBoundary fallback={<p>{t.about.closing}</p>}><DayLog language={language}/></ExperienceBoundary>
        </section>
        <section id="contact" className="section shell">
          <div className="contact-block"><div><p className="eyebrow">{c.contact}</p><h2>{t.contact.title}</h2><p>{t.contact.body}</p></div><div className="contact-links">
            <a href="mailto:nahuelmatiasrotela@gmail.com"><span>{t.contact.emailLabel}</span><strong>nahuelmatiasrotela@gmail.com ↗</strong></a>
            <a href="https://www.linkedin.com/in/nahuelrotela" rel="noopener noreferrer" target="_blank"><span>LinkedIn</span><strong>/in/nahuelrotela ↗</strong></a>
            <a href="https://github.com/MNahuelRotela" rel="noopener noreferrer" target="_blank"><span>GitHub</span><strong>MNahuelRotela ↗</strong></a>
            <a href="https://wa.me/34651361586" rel="noopener noreferrer" target="_blank"><span>WhatsApp</span><strong>+34 651 36 15 86 ↗</strong></a>
            <a href={cvPath(language)} download><span>{t.contact.cvLabel}</span><strong>PDF ↓</strong></a>
          </div><p className="contact-meta">{t.contact.location} · {t.contact.note}</p></div>
        </section>
      </main>
      <footer className="shell site-footer"><BrandMark/><span>{t.footer}</span><a href="#top">{es ? "Volver arriba" : "Back to top"} ↑</a></footer>
    </>
  );
}
