"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownToLine,
  Check,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  Filter,
  Layers3,
  PackageCheck,
  RotateCw,
  Search,
  SlidersHorizontal,
  UploadCloud,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type { Language } from "../content/portfolio";

export type ScalePhase = {
  id: string;
  label: string;
  title: string;
  description: string;
  practices: readonly string[];
  statusText: string;
};

type ScaleWorkbenchProps = {
  phases: readonly ScalePhase[];
  representativeLabel: string;
  language: Language;
  theme: "light" | "dark";
};

const calculatedRows = [
  ["A-104", "North", "Base", "4,280", "+ 4.0", "4,451"],
  ["A-118", "North", "Review", "4,910", "+ 2.5", "5,033"],
  ["B-207", "South", "Base", "3,860", "+ 3.2", "3,984"],
  ["C-311", "West", "Draft", "5,240", "+ 1.8", "5,334"],
];

const exploredRows = [
  ["A-104", "North", "Base", "Ready"],
  ["B-207", "South", "Review", "Pending"],
  ["C-311", "West", "Base", "Ready"],
  ["D-402", "North", "Draft", "Exception"],
  ["E-516", "South", "Review", "Ready"],
];

const queuedJobs = [
  { id: "BATCH-A17", kind: "Recalculation", progress: 82, worker: "worker-03" },
  { id: "EXPORT-C04", kind: "Workbook", progress: 58, worker: "worker-07" },
  { id: "IMPORT-F12", kind: "Validation", progress: 31, worker: "worker-02" },
];

const deliveredFiles = [
  { name: "scenario-summary.xlsx", meta: "Workbook", status: "ready" },
  { name: "audit-report.csv", meta: "Trace", status: "ready" },
  { name: "exceptions.csv", meta: "Validation", status: "checking" },
];

function SimulateView({ language }: { language: Language }) {
  const labels =
    language === "es"
      ? ["Entidad", "Región", "Escenario", "Base", "Ajuste", "Resultado"]
      : ["Entity", "Region", "Scenario", "Base", "Adjustment", "Result"];

  return (
    <div className="scale-grid-view" aria-label={language === "es" ? "Grilla de cálculos representativa" : "Representative calculation grid"}>
      <div className="scale-formula-bar">
        <span>fx</span>
        <code>result = base × (1 + adjustment)</code>
        <strong>{language === "es" ? "6 dependencias" : "6 dependencies"}</strong>
      </div>
      <div className="scale-data-grid scale-data-grid-six">
        {labels.map((label) => (
          <div key={label} className="scale-grid-head">{label}</div>
        ))}
        {calculatedRows.flatMap((row, rowIndex) =>
          row.map((cell, cellIndex) => (
            <motion.div
              key={`${rowIndex}-${cellIndex}`}
              className={`scale-grid-cell ${cellIndex === 5 ? "is-calculated" : ""}`}
              initial={cellIndex === 5 ? { backgroundColor: "var(--accent-soft)" } : false}
              animate={cellIndex === 5 ? { backgroundColor: ["var(--accent-soft)", "transparent"] } : undefined}
              transition={{ duration: 1.3, delay: rowIndex * 0.11 }}
            >
              {cell}
            </motion.div>
          )),
        )}
      </div>
      <div className="scale-grid-summary">
        <span>{language === "es" ? "Cambios propagados" : "Changes propagated"}</span>
        <strong><Check size={12} /> {language === "es" ? "Consistente" : "Consistent"}</strong>
      </div>
    </div>
  );
}

function ExploreView({ language }: { language: Language }) {
  const labels =
    language === "es"
      ? ["Referencia", "Región", "Escenario", "Estado"]
      : ["Reference", "Region", "Scenario", "Status"];

  return (
    <div className="scale-explore-view">
      <div className="scale-filter-row">
        <div className="scale-search">
          <Search size={12} />
          <span>{language === "es" ? "Buscar por referencia" : "Search by reference"}</span>
          <kbd>⌘ K</kbd>
        </div>
        <button type="button" tabIndex={-1}><Filter size={12} /> {language === "es" ? "Estado: activos" : "Status: active"}</button>
        <button type="button" tabIndex={-1}><SlidersHorizontal size={12} /> {language === "es" ? "3 filtros" : "3 filters"}</button>
      </div>
      <div className="scale-explore-table">
        <div className="scale-explore-row is-head">
          {labels.map((label) => <span key={label}>{label}</span>)}
        </div>
        {exploredRows.map((row, index) => (
          <motion.div
            key={row[0]}
            className={`scale-explore-row ${index === 2 ? "is-selected" : ""}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.055 }}
          >
            {row.map((cell, cellIndex) => (
              <span key={cellIndex} className={cellIndex === 3 ? `status-${cell.toLowerCase()}` : ""}>{cell}</span>
            ))}
          </motion.div>
        ))}
      </div>
      <div className="scale-context-bar">
        <span>{language === "es" ? "Vista guardada · Operaciones" : "Saved view · Operations"}</span>
        <strong>{language === "es" ? "Contexto persistido" : "Context persisted"}</strong>
      </div>
    </div>
  );
}

function ProcessView({ language }: { language: Language }) {
  return (
    <div className="scale-process-view">
      <div className="scale-worker-rail" aria-hidden="true">
        <span>API</span>
        <ChevronRight size={12} />
        <span>QUEUE</span>
        <ChevronRight size={12} />
        <span>WORKERS</span>
      </div>
      <div className="scale-job-list">
        {queuedJobs.map((job, index) => (
          <motion.div
            key={job.id}
            className="scale-job"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
          >
            <div className="scale-job-icon"><UploadCloud size={14} /></div>
            <div>
              <div className="scale-job-title">
                <strong>{job.id}</strong>
                <span>{job.kind}</span>
              </div>
              <div className="scale-progress"><motion.span initial={{ width: 0 }} animate={{ width: `${job.progress}%` }} transition={{ duration: 0.85, delay: 0.12 + index * 0.08 }} /></div>
            </div>
            <div className="scale-job-meta">
              <span>{job.worker}</span>
              <strong>{job.progress}%</strong>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="scale-process-foot">
        <span><RotateCw size={11} /> {language === "es" ? "Reintentos controlados" : "Controlled retries"}</span>
        <span>{language === "es" ? "Progreso persistido" : "Persisted progress"}</span>
      </div>
    </div>
  );
}

function DeliverView({ language }: { language: Language }) {
  return (
    <div className="scale-deliver-view">
      <div className="scale-delivery-summary">
        <div>
          <span>{language === "es" ? "Centro de descargas" : "Download center"}</span>
          <strong>{language === "es" ? "Resultados observables" : "Observable results"}</strong>
        </div>
        <ArrowDownToLine size={18} />
      </div>
      <div className="scale-file-list">
        {deliveredFiles.map((file, index) => (
          <motion.div
            key={file.name}
            className="scale-file"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.08 }}
          >
            <span className="scale-file-type">{file.name.split(".").at(-1)}</span>
            <div>
              <strong>{file.name}</strong>
              <small>{file.meta} · trace-{String(index + 14).padStart(3, "0")}</small>
            </div>
            <span className={`scale-file-status ${file.status}`}>
              {file.status === "ready"
                ? language === "es" ? "Listo" : "Ready"
                : language === "es" ? "Validando" : "Checking"}
            </span>
          </motion.div>
        ))}
      </div>
      <div className="scale-audit-line">
        <span>request</span><i /><span>job</span><i /><span>storage</span><i /><strong>download</strong>
      </div>
    </div>
  );
}

function PhaseVisual({ phaseId, language }: { phaseId: string; language: Language }) {
  if (phaseId === "explore") return <ExploreView language={language} />;
  if (phaseId === "process") return <ProcessView language={language} />;
  if (phaseId === "deliver") return <DeliverView language={language} />;
  return <SimulateView language={language} />;
}

function ScaleArtifact({ phaseId, language }: { phaseId: string; language: Language }) {
  const isSpanish = language === "es";

  if (phaseId === "explore") {
    return (
      <div className="scale-artifact scale-artifact-explore">
        <div className="artifact-titlebar">
          <span className="artifact-file-icon is-csv"><FileText size={15} /></span>
          <div>
            <strong>compensation-dataset.csv</strong>
            <small>{isSpanish ? "Vista operativa" : "Operational view"}</small>
          </div>
          <em>CSV</em>
        </div>
        <div className="artifact-filterbar">
          <span><Search size={9} /> A-10</span>
          <i><Filter size={9} /> 3</i>
        </div>
        <div className="artifact-table artifact-table-four">
          {["ID", isSpanish ? "REGIÓN" : "REGION", isSpanish ? "ESCENARIO" : "SCENARIO", isSpanish ? "ESTADO" : "STATUS"].map((label) => (
            <b key={label}>{label}</b>
          ))}
          {[
            ["A-104", "NORTH", "BASE", "READY"],
            ["B-207", "SOUTH", "REVIEW", "PENDING"],
            ["C-311", "WEST", "BASE", "READY"],
          ].flatMap((row, rowIndex) =>
            row.map((cell, cellIndex) => (
              <span key={`${rowIndex}-${cellIndex}`} className={rowIndex === 2 ? "is-selected" : ""}>{cell}</span>
            )),
          )}
        </div>
        <div className="artifact-foot">
          <span>{isSpanish ? "Vista guardada" : "Saved view"}</span>
          <strong>{isSpanish ? "Contexto persistido" : "Context persisted"}</strong>
        </div>
      </div>
    );
  }

  if (phaseId === "process") {
    return (
      <div className="scale-artifact scale-artifact-process">
        <div className="artifact-route">
          <span>UPLOAD</span><ChevronRight size={9} /><span>QUEUE</span><ChevronRight size={9} /><strong>WORKERS</strong>
        </div>
        <div className="artifact-job-stack">
          {[
            ["bulk-import.csv", "82%"],
            ["calculation-jobs.ndjson", "58%"],
            ["report-export.xlsx", "31%"],
          ].map(([name, progress], index) => (
            <div key={name} className="artifact-job-card">
              <span><Layers3 size={12} /></span>
              <div>
                <strong>{name}</strong>
                <i><b style={{ width: progress }} /></i>
              </div>
              <em>{progress}</em>
              <small>0{index + 1}</small>
            </div>
          ))}
        </div>
        <div className="artifact-foot">
          <span>{isSpanish ? "Reintentos controlados" : "Controlled retries"}</span>
          <strong>{isSpanish ? "Fuera de HTTP" : "Outside HTTP"}</strong>
        </div>
      </div>
    );
  }

  if (phaseId === "deliver") {
    return (
      <div className="scale-artifact scale-artifact-deliver">
        <div className="artifact-package-head">
          <span><PackageCheck size={16} /></span>
          <div>
            <strong>{isSpanish ? "Paquete de resultados" : "Results package"}</strong>
            <small>trace-014 / ready</small>
          </div>
        </div>
        <div className="artifact-delivery-files">
          {[
            ["XLSX", "scenario-summary.xlsx"],
            ["CSV", "audit-report.csv"],
            ["CSV", "exceptions.csv"],
          ].map(([extension, name]) => (
            <div key={name}>
              <span>{extension}</span>
              <strong>{name}</strong>
              <Check size={10} />
            </div>
          ))}
        </div>
        <div className="artifact-trace">
          <span>REQUEST</span><i /><span>JOB</span><i /><span>STORAGE</span><i /><strong>DOWNLOAD</strong>
        </div>
      </div>
    );
  }

  return (
    <div className="scale-artifact scale-artifact-simulate">
      <div className="artifact-titlebar">
        <span className="artifact-file-icon is-xlsx"><FileSpreadsheet size={15} /></span>
        <div>
          <strong>compensation-scenario.xlsx</strong>
          <small>{isSpanish ? "Simulación activa" : "Active simulation"}</small>
        </div>
        <em>XLSX</em>
      </div>
      <div className="artifact-formula">
        <span>fx</span>
        <code>= BASE * (1 + ADJUSTMENT)</code>
      </div>
      <div className="artifact-table artifact-table-five">
        {["ID", "BASE", "ADJ", "TOTAL", "Δ"].map((label) => <b key={label}>{label}</b>)}
        {[
          ["A-104", "4,280", "4.0", "4,451", "+171"],
          ["A-118", "4,910", "2.5", "5,033", "+123"],
          ["B-207", "3,860", "3.2", "3,984", "+124"],
        ].flatMap((row, rowIndex) =>
          row.map((cell, cellIndex) => (
            <span key={`${rowIndex}-${cellIndex}`} className={cellIndex === 3 ? "is-result" : ""}>{cell}</span>
          )),
        )}
      </div>
      <div className="artifact-sheet-tabs">
        <span>SCENARIO</span>
        <span>RULES</span>
        <strong>{isSpanish ? "CONSISTENTE" : "CONSISTENT"}</strong>
      </div>
    </div>
  );
}

export default function ScaleWorkbench({
  phases,
  representativeLabel,
  language,
  theme,
}: ScaleWorkbenchProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [ambientPaused, setAmbientPaused] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotion = useReducedMotion();
  const instanceId = useId().replace(/:/g, "");
  const activePhase = phases[activeIndex];

  useEffect(() => {
    const element = wrapperRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting && entry.intersectionRatio >= 0.34),
      { threshold: [0, 0.34, 0.7] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible || reducedMotion || ambientPaused || manualPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % phases.length);
    }, 5600);
    return () => window.clearInterval(timer);
  }, [ambientPaused, isVisible, manualPaused, phases.length, reducedMotion]);

  useEffect(
    () => () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    },
    [],
  );

  const activatePhase = (index: number, pause = true) => {
    setActiveIndex(index);
    if (!pause || reducedMotion) return;

    setManualPaused(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => setManualPaused(false), 11000);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % phases.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + phases.length) % phases.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = phases.length - 1;
    else if (event.key === "Enter") {
      activatePhase(index);
      return;
    } else {
      return;
    }

    event.preventDefault();
    activatePhase(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      ref={wrapperRef}
      className="scale-workbench"
      data-theme-context={theme}
      onMouseEnter={() => setAmbientPaused(true)}
      onMouseLeave={() => setAmbientPaused(false)}
      onFocusCapture={() => setAmbientPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setAmbientPaused(false);
      }}
    >
      <div className="scale-console">
        <div className="scale-console-bar">
          <div className="scale-console-brand">
            <span className="live-dot" />
            <strong>NR / LOAD LAB</strong>
          </div>
          <span>{representativeLabel}</span>
          <span className="scale-console-state">
            {String(activeIndex + 1).padStart(2, "0")} / {String(phases.length).padStart(2, "0")}
          </span>
        </div>

        <div className="scale-tabs" role="tablist" aria-label={language === "es" ? "Fases del flujo de escala" : "Scale workflow phases"}>
          {phases.map((phase, index) => (
            <button
              key={phase.id}
              ref={(node) => { tabRefs.current[index] = node; }}
              id={`${instanceId}-tab-${phase.id}`}
              type="button"
              role="tab"
              aria-selected={activeIndex === index}
              aria-controls={`${instanceId}-panel-${phase.id}`}
              tabIndex={activeIndex === index ? 0 : -1}
              className={activeIndex === index ? "is-active" : ""}
              onClick={() => activatePhase(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {phase.label}
              {activeIndex === index && (
                <motion.i layoutId={`${instanceId}-active-tab`} transition={{ duration: reducedMotion ? 0 : 0.35 }} />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activePhase.id}
            id={`${instanceId}-panel-${activePhase.id}`}
            role="tabpanel"
            aria-labelledby={`${instanceId}-tab-${activePhase.id}`}
            className="scale-console-body"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="scale-product-stage">
              <div className="scale-stage-head">
                <span>{activePhase.label} / WORKSPACE</span>
                <strong><i /> {activePhase.statusText}</strong>
              </div>
              <PhaseVisual phaseId={activePhase.id} language={language} />
            </div>

            <aside className="scale-phase-copy">
              <span className="scale-phase-index">{String(activeIndex + 1).padStart(2, "0")}</span>
              <h3>{activePhase.title}</h3>
              <p>{activePhase.description}</p>
              <div className="scale-practices">
                {activePhase.practices.map((practice, index) => (
                  <div key={practice}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {practice}
                  </div>
                ))}
              </div>
            </aside>
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={activePhase.id}
          className="scale-artifact-frame"
          data-phase={activePhase.id}
          initial={reducedMotion ? false : { opacity: 0, x: -12, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0, x: 10, scale: 0.97 }}
          transition={{ duration: reducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        >
          <ScaleArtifact phaseId={activePhase.id} language={language} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
