"use client";

import { useEffect, useRef, useState } from "react";
import type { Language } from "../content/portfolio";

const chapters = {
  es: [
    ["07:14", "Contexto", "Entender el problema, las personas y las reglas."],
    ["11:38", "Diseño", "Definir límites, contratos y decisiones."],
    ["18:42", "Operación", "Construir, probar y observar el sistema."],
    ["00:17", "Entrega", "Revisar el resultado y responder por él."],
  ],
  en: [
    ["07:14", "Context", "Understand the problem, people and rules."],
    ["11:38", "Design", "Define boundaries, contracts and decisions."],
    ["18:42", "Operation", "Build, test and observe the system."],
    ["00:17", "Delivery", "Review the outcome and own it."],
  ],
} as const;
const scenes = ["context", "design", "operation", "delivery"] as const;
const framePath = (index: number) => `/editorial/day-${scenes[index]}.webp`;

export default function DayLog({ language }: { language: Language }) {
  const es = language === "es";
  const [frame, setFrame] = useState(0);
  const [displayed, setDisplayed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [reduce, setReduce] = useState(true);
  const areaRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const chapter = chapters[language][frame];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduce(preference.matches);
      if (preference.matches) setPlaying(false);
    };
    update();
    preference.addEventListener("change", update);
    const visibility = () => setPageVisible(!document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      preference.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    if (!open || !areaRef.current) return;
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(areaRef.current);
    return () => observer.disconnect();
  }, [open]);

  useEffect(() => {
    if (!open || frame === displayed) return;
    let active = true;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (active) { setDisplayed(frame); setFailed(false); }
    };
    image.onerror = () => {
      if (active) { setFailed(true); setPlaying(false); }
    };
    image.src = framePath(frame);
    return () => { active = false; image.onload = null; image.onerror = null; };
  }, [open, frame, displayed]);

  useEffect(() => {
    if (!open || !playing || reduce || !visible || !pageVisible || frame !== displayed) return;
    if (frame >= scenes.length - 1) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setFrame(frame + 1), 2400);
    return () => window.clearTimeout(timer);
  }, [open, playing, reduce, visible, pageVisible, frame, displayed]);

  return (
    <details className="day-log" onToggle={event => {
      setOpen(event.currentTarget.open);
      if (!event.currentTarget.open) setPlaying(false);
    }}>
      <summary><span>{es ? "Bitácora de una jornada" : "A day in the work log"}</span><span className="eyebrow">{open ? es ? "Cerrar" : "Close" : es ? "Explorar la secuencia" : "Explore the sequence"} {open ? "−" : "+"}</span></summary>
      {open && <div ref={areaRef} className="day-log-body">
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={displayed} className="day-scene" src={framePath(displayed)} width={960} height={720} decoding="async" alt={es ? "Escena ilustrativa del espacio de trabajo" : "Illustrative workspace scene"} onError={() => { setFailed(true); setPlaying(false); }} />
          <figcaption>{es ? "Escenas editoriales generadas con IA" : "AI-generated editorial scenes"} · {chapters[language][displayed][0]}</figcaption>
        </figure>
        <div className="day-log-controls">
          <span className="eyebrow">{chapter[0]}</span><h3>{chapter[1]}</h3><p>{chapter[2]}</p>
          <label htmlFor="day-frame">{es ? "Recorrer la jornada" : "Explore the day"}</label>
          <input id="day-frame" type="range" min="0" max={scenes.length - 1} step="1" value={frame} aria-valuetext={chapter[0] + " – " + chapter[1]} onChange={event => { setPlaying(false); setFrame(Number(event.target.value)); }} />
          <div className="day-chapters">
            {chapters[language].map((item, index) => <button key={item[0]} type="button" onClick={() => { setPlaying(false); setFailed(false); setFrame(index); }} aria-pressed={frame === index}>{item[0]}</button>)}
          </div>
          {!reduce && <button className="text-button" type="button" onClick={() => {
            if (frame >= scenes.length - 1) setFrame(0);
            setPlaying(!playing);
          }}>{playing ? es ? "Pausar" : "Pause" : es ? "Reproducir" : "Play"}</button>}
          {failed && <p role="status">{es ? "Imagen no disponible. Puedes seguir explorando las etapas." : "Image unavailable. You can still explore the stages."}</p>}
          <a className="text-button" href="#work">{es ? "Ver proyectos" : "View projects"} ↗</a>
        </div>
      </div>}
      <noscript><p>{chapters[language].map(item => item[1] + " — " + item[2]).join(" / ")}</p></noscript>
    </details>
  );
}
