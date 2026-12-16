import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BODY, DISPLAY } from "../fonts";
import { COLORS, glass } from "../theme";
import { ease, Highlight, pop, rise, Words } from "../ui/anim";
import { StepHeader } from "../ui/StepHeader";

const SEGMENTS = [
  { label: "Argumentación", pct: 40, color: COLORS.mint },
  { label: "Uso de fuentes", pct: 35, color: COLORS.cyan },
  { label: "Estructura", pct: 25, color: COLORS.yellow },
];

// Donut chart whose segments draw in one after another.
const Donut: React.FC<{ readonly start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const R = 120;
  const circ = 2 * Math.PI * R;
  const total = ease(frame, start, 34);
  let acc = 0;
  const shown = Math.round(100 * total);
  return (
    <div style={{ position: "relative", width: 330, height: 330, scale: String(0.8 + 0.2 * pop(frame, start - 4, 16)) }}>
      <svg width={330} height={330} viewBox="0 0 330 330" style={{ rotate: "-90deg" }}>
        <circle cx={165} cy={165} r={R} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={46} />
        {SEGMENTS.map((s) => {
          const from = acc / 100;
          acc += s.pct;
          const to = acc / 100;
          const visible = Math.max(0, Math.min(total, to) - from);
          const gap = 0.012;
          return (
            <circle
              key={s.label}
              cx={165}
              cy={165}
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth={46}
              strokeDasharray={`${Math.max(0, visible - gap) * circ} ${circ}`}
              strokeDashoffset={-from * circ}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: COLORS.white,
        }}
      >
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 76, lineHeight: 1 }}>{shown}%</div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 26, opacity: 0.8 }}>total</div>
      </div>
    </div>
  );
};

export const Step3: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ padding: "130px 90px 100px" }}>
      <StepHeader step={3} color={COLORS.mint} />
      <div style={{ marginTop: 44 }}>
        <Words
          text="Pondera y"
          start={6}
          style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 100, lineHeight: 1.05, color: COLORS.white }}
        />
        <Highlight text="valida" start={12} color={COLORS.mint} textColor={COLORS.ink} fontSize={110} />
      </div>
      <div
        style={{
          marginTop: 26,
          fontFamily: BODY,
          fontWeight: 500,
          fontSize: 42,
          lineHeight: 1.3,
          color: COLORS.soft,
          ...rise(frame, 20, 24),
        }}
      >
        Da un peso a cada criterio y pruébala con un trabajo real.
      </div>
      <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 34 }}>
        <Donut start={28} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
          {SEGMENTS.map((s, i) => (
            <div
              key={s.label}
              style={{
                ...glass,
                borderRadius: 24,
                padding: "16px 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                ...rise(frame, 34 + i * 6, 30),
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: s.color }} />
                <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 32, color: COLORS.white }}>{s.label}</span>
              </div>
              <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 36, color: s.color }}>{s.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
