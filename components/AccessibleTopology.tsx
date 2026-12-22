"use client";

import { useState } from "react";
import type { Language } from "../content/portfolio";

type Node = { label: string; kicker: string; summary: string; practices: readonly string[] };

export default function AccessibleTopology({ nodes, language }: { nodes: readonly Node[]; language: Language }) {
  const [active, setActive] = useState(0);
  const es = language === "es";
  const node = nodes[active];
  return (
    <div className="route-console">
      <div className="route-map">
        <div className="console-header"><span>{es ? "Recorrido de una solicitud" : "Request journey"}</span><span>{active + 1} / {nodes.length}</span></div>
        <ol className="route-nodes">
          {nodes.map((item, index) => (
            <li key={item.label}>
              <button type="button" aria-pressed={index === active} onClick={() => setActive(index)}
                className={index === active ? "route-node active" : "route-node"}>
                <span className="node-number">{String(index + 1).padStart(2, "0")}</span>
                <strong>{item.label}</strong><small>{item.kicker}</small>
              </button>
            </li>
          ))}
        </ol>
        <p className="route-caption">{es ? "Selecciona un punto para explorar sus responsabilidades." : "Select a step to explore its responsibilities."}</p>
        <noscript><ul className="check-list">{nodes.map(item => <li key={item.label}><strong>{item.label}</strong> {item.summary}</li>)}</ul></noscript>
      </div>
      <div className="route-inspector" aria-live="polite">
        <span className="eyebrow">{node.kicker}</span><h3>{node.label}</h3><p>{node.summary}</p>
        <ul className="check-list">{node.practices.map(practice => <li key={practice}>{practice}</li>)}</ul>
        <div className="route-navigation">
          <button type="button" disabled={active === 0} onClick={() => setActive(active - 1)}>← {es ? "Anterior" : "Previous"}</button>
          <button type="button" disabled={active === nodes.length - 1} onClick={() => setActive(active + 1)}>{es ? "Siguiente" : "Next"} →</button>
        </div>
      </div>
    </div>
  );
}
