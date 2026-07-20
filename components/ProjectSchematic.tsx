"use client";

import { motion } from "framer-motion";

type ProjectSchematicProps = {
  index: number;
};

const traces = [
  {
    labels: ["UI", "API", "RULES", "QUEUE", "DB", "EXPORT"],
    points: [
      [38, 78],
      [128, 42],
      [218, 78],
      [308, 42],
      [398, 78],
      [488, 42],
    ],
  },
  {
    labels: ["LEGACY", "DISCOVERY", "DOMAIN", "AUTH", "TARGET"],
    points: [
      [38, 52],
      [145, 92],
      [260, 52],
      [370, 92],
      [482, 52],
    ],
  },
  {
    labels: ["REQUEST", "QUEUE", "WORKER", "DB", "STORAGE"],
    points: [
      [38, 78],
      [148, 78],
      [258, 38],
      [368, 78],
      [482, 38],
    ],
  },
] as const;

export default function ProjectSchematic({ index }: ProjectSchematicProps) {
  const trace = traces[index] ?? traces[0];
  const path = trace.points
    .map(([x, y], pointIndex) => `${pointIndex === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");
  const signalX = trace.points.map(([x]) => x);
  const signalY = trace.points.map(([, y]) => y);

  return (
    <div className="project-schematic" aria-hidden="true">
      <div className="project-schematic-head">
        <span>ARCH / TRACE_{String(index + 1).padStart(2, "0")}</span>
        <span className="project-schematic-status">
          <i />
          observable
        </span>
      </div>

      <svg viewBox="0 0 520 132" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={`trace-gradient-${index}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--trace-warm)" />
            <stop offset="48%" stopColor="var(--trace-accent)" />
            <stop offset="100%" stopColor="var(--trace-green)" />
          </linearGradient>
        </defs>

        <path
          d={path}
          fill="none"
          stroke={`url(#trace-gradient-${index})`}
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="project-route-line"
        />

        {trace.points.map(([x, y], pointIndex) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="13" className="project-node-halo" />
            <circle cx={x} cy={y} r="3.2" className="project-node-core" />
            <text x={x} y={y + 27} textAnchor="middle">
              {trace.labels[pointIndex]}
            </text>
          </g>
        ))}

        <motion.circle
          r="3.5"
          className="project-signal"
          animate={{ cx: signalX, cy: signalY }}
          transition={{
            duration: 4.8 + index * 0.6,
            repeat: Infinity,
            ease: "linear",
            times: signalX.map((_, pointIndex) => pointIndex / (signalX.length - 1)),
          }}
        />
      </svg>

      <div className="project-schematic-foot">
        <span>input</span>
        <span>decision path</span>
        <span>observable result</span>
      </div>
    </div>
  );
}
