"use client";
import { useState } from "react";

type TopologyNode = { label: string; kicker: string; summary: string; practices: readonly string[] };
type Props = { nodes: readonly TopologyNode[]; hint: string; selectedLabel: string; practicesLabel: string; routeLabel: string; previousLabel: string; nextLabel: string; recenterLabel: string; theme: "light" | "dark" };

export default function SystemTopology({ nodes, selectedLabel, practicesLabel, routeLabel, previousLabel, nextLabel }: Props) {
  const [active, setActive] = useState(0);
  const node = nodes[active];
  return <div className="topology-console">
    <div className="topology-stage rounded-[1.75rem] p-5 sm:p-8">
      <p className="micro-label mb-5">{routeLabel} · {active + 1} / {nodes.length}</p>
      <ol className="grid gap-2">
        {nodes.map((item, index) => <li key={item.label}><button type="button" aria-pressed={active === index} onClick={() => setActive(index)} className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-[color:var(--line)] bg-[color:var(--surface)] p-3 text-left text-[color:var(--ink-main)]" style={active === index ? {borderColor: 'var(--accent)', background: 'var(--accent-soft)'} : undefined}><span className="font-mono text-[color:var(--accent)]">{String(index + 1).padStart(2, '0')}</span><strong>{item.label}</strong><span className="ml-auto text-xs text-[color:var(--ink-muted)]">{item.kicker}</span></button></li>)}
      </ol>
    </div>
    <aside className="topology-inspector" aria-live="polite">
      <p className="micro-label">{selectedLabel}</p>
      <h3 className="mt-4 text-3xl font-medium text-[color:var(--ink-strong)]">{node.label}</h3>
      <p className="mt-4 text-sm leading-relaxed text-[color:var(--ink-muted)]">{node.summary}</p>
      <p className="micro-label mt-6">{practicesLabel}</p>
      <ul className="mt-3">{node.practices.map((practice, index) => <li key={practice} className="topology-practice"><span>{index + 1}</span>{practice}</li>)}</ul>
      <div className="topology-navigation"><button type="button" disabled={active === 0} onClick={() => setActive(active - 1)}>{previousLabel}</button><button type="button" disabled={active === nodes.length - 1} onClick={() => setActive(active + 1)}>{nextLabel}</button></div>
    </aside>
  </div>;
}
