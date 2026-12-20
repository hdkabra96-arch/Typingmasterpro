"use client";

import React from "react";

interface Point {
  sec: number;
  wpm: number;
}

export function WpmChart({ data }: { data: Point[] }) {
  if (!data || data.length < 2) {
    return (
      <div className="flex h-36 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs text-[var(--text-muted)]">
        Type for a few more seconds to generate a speed curve.
      </div>
    );
  }

  const width = 640;
  const height = 180;
  const padX = 36;
  const padY = 22;

  const maxSec = Math.max(...data.map((d) => d.sec), 1);
  const maxWpm = Math.max(...data.map((d) => d.wpm), 20);
  const ceilWpm = Math.ceil(maxWpm / 10) * 10;

  const x = (sec: number) => padX + (sec / maxSec) * (width - padX * 2);
  const y = (wpm: number) => height - padY - (wpm / ceilWpm) * (height - padY * 2);

  const linePath = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${x(d.sec).toFixed(1)} ${y(d.wpm).toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${x(data[data.length - 1].sec).toFixed(1)} ${(height - padY).toFixed(1)} L ${x(data[0].sec).toFixed(1)} ${(height - padY).toFixed(1)} Z`;

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
      <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
        <span>Speed Over Time (WPM)</span>
        <span>Peak: {maxWpm} WPM</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full">
        <defs>
          <linearGradient id="amberArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D4912A" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#D4912A" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.5, 1].map((ratio) => {
          const val = Math.round(ceilWpm * ratio);
          const py = y(val);
          return (
            <g key={ratio}>
              <line
                x1={padX}
                y1={py}
                x2={width - padX}
                y2={py}
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeDasharray="4 4"
              />
              <text
                x={padX - 8}
                y={py + 4}
                textAnchor="end"
                fontSize="10"
                fill="currentColor"
                opacity="0.55"
              >
                {val}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#amberArea)" />
        <path
          d={linePath}
          fill="none"
          stroke="#D4912A"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {data.map((d) => (
          <circle
            key={d.sec}
            cx={x(d.sec)}
            cy={y(d.wpm)}
            r="3"
            fill="#FFFBF5"
            stroke="#D4912A"
            strokeWidth="2"
          />
        ))}
      </svg>
    </div>
  );
}
