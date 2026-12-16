import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BODY, DISPLAY } from "../fonts";
import { COLORS, glass } from "../theme";
import { Highlight, pop, rise, Words } from "../ui/anim";

const RECAP = [
  { n: "01", label: "Criterios", color: COLORS.cyan },
  { n: "02", label: "Niveles", color: COLORS.yellow },
  { n: "03", label: "Ponderación", color: COLORS.mint },
];

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const banner = pop(frame, 30, 16);
  return (
    <AbsoluteFill style={{ padding: "150px 90px 100px" }}>
      <Words
        text="¡Compártela antes de la"
        start={2}
        stagger={2}
        style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 104, lineHeight: 1.05, color: COLORS.white }}
      />
      <div style={{ marginTop: 6 }}>
        <Highlight text="entrega!" start={10} color={COLORS.pink} textColor={COLORS.white} fontSize={124} />
      </div>
      <div
        style={{
          marginTop: 26,
          fontFamily: BODY,
          fontWeight: 500,
          fontSize: 44,
          color: COLORS.soft,
          ...rise(frame, 14, 24),
        }}
      >
        Que tus estudiantes sepan cómo serán evaluados.
      </div>

      <div style={{ marginTop: 46, display: "flex", flexDirection: "column", gap: 16, width: 470 }}>
        {RECAP.map((r, i) => (
          <div
            key={r.n}
            style={{
              ...glass,
              borderRadius: 26,
              padding: "16px 24px",
              display: "flex",
              alignItems: "center",
              gap: 20,
              ...rise(frame, 18 + i * 4, 30),
            }}
          >
            <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, color: r.color }}>{r.n}</span>
            <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 40, color: COLORS.white }}>{r.label}</span>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 34,
          alignSelf: "flex-start",
          padding: "18px 34px",
          borderRadius: 60,
          backgroundColor: COLORS.yellow,
          color: COLORS.ink,
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 40,
          boxShadow: "0 16px 40px rgba(255,214,10,0.4)",
          scale: String(banner),
          rotate: `${-3 + (1 - banner) * 12}deg`,
        }}
      >
        Evalúa con claridad ✦
      </div>
    </AbsoluteFill>
  );
};
