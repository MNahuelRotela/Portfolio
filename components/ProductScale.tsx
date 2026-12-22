"use client";

import { useId, useRef, useState } from "react";
import type { Language } from "../content/portfolio";

type Phase = { id: string; label: string; title: string; description: string; practices: readonly string[]; statusText: string };
const records = [
  { id: "A-104", region: "North", base: 4280 },
  { id: "A-118", region: "North", base: 4910 },
  { id: "B-207", region: "South", base: 3860 },
  { id: "C-311", region: "West", base: 5240 },
];

function ProductVisual({ language, active }: { language: Language; active: number }) {
  const es = language === "es";
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const money = (amount: number) => new Intl.NumberFormat(es ? "es-ES" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  const filtered = records.filter(record => record.id.toLowerCase().includes(query.toLowerCase()) && (!region || record.region === region));
  if (active < 2) {
    const displayed = active === 0 ? records : filtered;
    return <>
      {active === 1 && <div className="scale-filters">
        <label>{es ? "Referencia" : "Reference"}<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="A-104"/></label>
        <label>{es ? "Región" : "Region"}<select value={region} onChange={event => setRegion(event.target.value)}><option value="">{es ? "Todas" : "All"}</option><option value="North">{es ? "Norte" : "North"}</option><option value="South">{es ? "Sur" : "South"}</option><option value="West">{es ? "Oeste" : "West"}</option></select></label>
      </div>}
      <table className="lab-table"><thead><tr><th>ID</th><th>{active === 0 ? "Base" : es ? "Región" : "Region"}</th><th>{es ? "Resultado" : "Result"}</th></tr></thead><tbody>
        {displayed.map(row => <tr key={row.id}><td>{row.id}</td><td>{active === 0 ? money(row.base) : ({ North: es ? "Norte" : "North", South: es ? "Sur" : "South", West: es ? "Oeste" : "West" })[row.region]}</td><td className="computed">{money(row.base * 1.04)}</td></tr>)}
      </tbody></table>
      <p className="lab-note" aria-live="polite">{active === 0 ? (es ? "Escenario ilustrativo · ajuste +4%" : "Illustrative scenario · +4% adjustment") : `${displayed.length} / ${records.length} ${es ? "resultados" : "results"}`}</p>
    </>;
  }
  if (active === 2) return <div className="job-examples">
    {[["RECALC-A17", 82], ["EXPORT-C04", 58], ["IMPORT-F12", 31]].map(([job, progress]) => <div key={job}><div><strong>{job}</strong><span>{progress}%</span></div><progress max={100} value={Number(progress)} aria-label={String(job)} /></div>)}
    <p className="lab-note">{es ? "Estados simulados para ilustrar el seguimiento de jobs." : "Simulated states illustrating job tracking."}</p>
  </div>;
  return <div className="file-examples">
    <div><span className="file-type">CSV</span><div><strong>scenario-summary.csv</strong><small>{es ? "Datos ficticios · listo para descargar" : "Synthetic data · ready to download"}</small></div><a className="small-button" download="scenario-summary.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent("id,base,adjustment,result\n" + records.map(row => `${row.id},${row.base},0.04,${(row.base * 1.04).toFixed(2)}`).join("\n"))}`}>↓</a></div>
    <p className="lab-note">{es ? "El archivo CSV contiene únicamente los datos del ejemplo." : "The CSV contains only data from the example."}</p>
  </div>;
}

export default function ProductScale({ language, phases }: { language: Language; phases: readonly Phase[] }) {
  const es = language === "es";
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const phase = phases[active];
  return <div className="scale-console-new">
    <div className="console-header"><span>{es ? "Flujo representativo · datos ficticios" : "Representative workflow · synthetic data"}</span><span>{active + 1} / {phases.length}</span></div>
    <div className="product-tabs" role="tablist" aria-label={es ? "Etapas del producto" : "Product stages"}>
      {phases.map((item, index) => <button key={item.id} id={`${id}-tab-${index}`} role="tab" type="button" aria-selected={active === index} aria-controls={`${id}-panel`} tabIndex={active === index ? 0 : -1} ref={element => { tabs.current[index] = element; }} onClick={() => setActive(index)} onKeyDown={event => {
        const next = event.key === "ArrowRight" ? (index + 1) % phases.length : event.key === "ArrowLeft" ? (index + phases.length - 1) % phases.length : event.key === "Home" ? 0 : event.key === "End" ? phases.length - 1 : -1;
        if (next !== -1) { event.preventDefault(); setActive(next); tabs.current[next]?.focus(); }
      }}><span>{String(index + 1).padStart(2, "0")}</span>{item.label}</button>)}
    </div>
    <div className="product-panel" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0}>
      <div className="product-visual" key={phase.id}>
        <p className="eyebrow">{phase.statusText}</p>
        <ProductVisual language={language} active={active}/>
        <div className="product-trace"><i/><i/><i/><i/></div>
      </div>
      <div className="product-copy"><h3>{phase.title}</h3><p>{phase.description}</p><ul className="check-list">{phase.practices.map(practice => <li key={practice}>{practice}</li>)}</ul></div>
    </div>
    <noscript><ul>{phases.map(item => <li key={item.id}>{item.label}: {item.description}</li>)}</ul></noscript>
  </div>;
}
