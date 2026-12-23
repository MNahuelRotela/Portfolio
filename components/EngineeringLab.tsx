"use client";

import { useState } from "react";
import type { Language } from "../content/portfolio";
import { calculate, checks, rows } from "../lib/compensation";

export default function EngineeringLab({ language }: { language: Language }) {
  const es = language === "es";
  const [adjustment, setAdjustment] = useState(400);
  const [results, setResults] = useState<boolean[] | null>(null);
  const format = (amount: number) => new Intl.NumberFormat(es ? "es-ES" : "en-GB", { style: "currency", currency: "EUR" }).format(amount / 100);
  const actions = [
    { title: es ? "Discovery" : "Discovery", desc: es ? "Acordar reglas y límites con producto." : "Agree rules and boundaries with product." },
    { title: "SDD", desc: es ? "Fijar contratos, invariantes y criterios." : "Define contracts, invariants and acceptance criteria." },
    { title: es ? "Pruebas" : "Tests", desc: es ? "Ejemplos verificables y TDD cuando aplica." : "Verifiable examples and TDD when applicable." },
    { title: es ? "Agentes + MCP" : "Agents + MCP", desc: es ? "Contexto autorizado, investigación e implementación." : "Authorized context, research and implementation." },
    { title: es ? "Revisión humana" : "Human review", desc: es ? "Revisar el diff, ejecutar regresiones y validar." : "Review the diff, run regressions and validate." },
    { title: es ? "Producción" : "Production", desc: es ? "CI/CD, observabilidad, hotfixes y responsabilidad." : "CI/CD, observability, hotfixes and ownership." },
  ];
  return (
    <div className="engineering-lab">
      <ol className="workflow-steps">
        {actions.map((action, index) => <li key={action.title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{action.title}</h3><p>{action.desc}</p></div></li>)}
      </ol>
      <div className="lab-console">
        <div className="console-header"><span>compensation.spec</span><span>{es ? "Ejemplo ejecutable" : "Runnable example"}</span></div>
        <div className="lab-content">
          <p className="eyebrow">{es ? "Datos ficticios · cálculo demostrativo" : "Synthetic data · illustrative calculation"}</p>
          <h3>{es ? "Una regla. Un resultado verificable." : "One rule. One verifiable result."}</h3>
          <div className="formula-block">result = round(base × (1 + adjustment), 2)</div>
          <label className="lab-adjustment" htmlFor="adjustment">{es ? "Ajuste de simulación" : "Scenario adjustment"} <strong>{adjustment / 100}%</strong></label>
          <input id="adjustment" type="range" min="0" max="1000" step="25" value={adjustment} onChange={event => { setAdjustment(Number(event.target.value)); setResults(null); }}/>
          <table className="lab-table">
            <thead><tr><th>{es ? "Entidad" : "Entity"}</th><th>{es ? "Base" : "Base"}</th><th>{es ? "Resultado" : "Result"}</th></tr></thead>
            <tbody>{rows.map(row => <tr key={row.id}><td>{row.id}</td><td>{format(row.base)}</td><td className="computed">{format(calculate(row.base, adjustment))}</td></tr>)}</tbody>
          </table>
          <div className="lab-test-header"><strong>{es ? "Criterios de aceptación" : "Acceptance checks"}</strong><button className="small-button" onClick={() => setResults(checks.map(check => check.test()))}>{es ? "Ejecutar pruebas" : "Run checks"} ↗</button></div>
          <ul className="lab-checks" aria-live="polite">
            {checks.map((check, index) => <li key={check.en}><span>{check[language]}</span><span className={results?.[index] ? "pass" : results ? "fail" : "pending"}>{results ? results[index] ? "PASS" : "FAIL" : es ? "Pendiente" : "Pending"}</span></li>)}
          </ul>
          <p className="lab-note">{es ? "Este ejemplo ejecuta reglas locales de una simulación ficticia. Ilustra el método de trabajo, sin código ni datos de clientes y sin representar una suite de producción." : "This example runs local rules for a fictional simulation. It illustrates the workflow without client code or data and does not represent a production test suite."}</p>
        </div>
      </div>
    </div>
  );
}
