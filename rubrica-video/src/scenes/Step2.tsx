import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BODY, DISPLAY } from "../fonts";
import { COLORS, glass } from "../theme";
import { ease, Highlight, rise, Words } from "../ui/anim";
import { StepHeader } from "../ui/StepHeader";

const Level: React.FC<{
  readonly label: string;
  readonly points: string;
  readonly pct: number;
  readonly color: string;
  readonly start: number;
}> = ({ label, points, pct, color, start }) => {
  const frame = useCurrentFrame();
  const t = ease(frame, start, 14);
  const grow = ease(frame, start + 4, 20);
  return (
    <div style={{ ...glass, borderRadius: 26, padding: "14px 24px", opacity: t, translate: `0px ${(1 - t) * 30}px` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: color }} />
          <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: COLORS.white }}>{label}</span>
        </div>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 36, color }}>{points}</span>
      </div>
      <div style={{ height: 14, borderRadius: 7, backgroundColor: "rgba(255,255,255,0.16)" }}>
        <div
          style={{
            height: "100%",
            width: `${pct * grow}%`,
            borderRadius: 9,
            backgroundColor: color,
            boxShadow: `0 0 24px ${color}`,
          }}
        />
      </div>
    </div>
  );
};

export const Step2: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ padding: "130px 90px 100px" }}>
      <StepHeader step={2} color={COLORS.yellow} />
      <div style={{ marginTop: 44 }}>
        <Words
          text="Describe los"
          start={6}
          style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 100, lineHeight: 1.05, color: COLORS.white }}
        />
        <Highlight text="niveles" start={12} color={COLORS.yellow} textColor={COLORS.ink} fontSize={110} />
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
        3 o 4 niveles de desempeño, con descriptores observables.
      </div>
      <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 12 }}>
        <Level label="Excelente" points="4" pct={100} color={COLORS.mint} start={28} />
        <Level label="Satisfactorio" points="3" pct={75} color={COLORS.cyan} start={33} />
        <Level label="En desarrollo" points="2" pct={50} color={COLORS.yellow} start={38} />
        <Level label="Insuficiente" points="1" pct={25} color={COLORS.pink} start={43} />
      </div>
    </AbsoluteFill>
  );
};
