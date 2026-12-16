import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BODY, DISPLAY } from "../fonts";
import { COLORS, glass } from "../theme";
import { ease, Highlight, pop, rise, Words } from "../ui/anim";
import { StepHeader } from "../ui/StepHeader";

const Criterion: React.FC<{ readonly label: string; readonly start: number }> = ({ label, start }) => {
  const frame = useCurrentFrame();
  const t = pop(frame, start, 18);
  const check = ease(frame, start + 10, 12);
  return (
    <div
      style={{
        ...glass,
        display: "flex",
        alignItems: "center",
        gap: 28,
        padding: "22px 30px",
        opacity: Math.min(1, t * 1.5),
        translate: `${(1 - t) * -140}px 0px`,
      }}
    >
      <div
        style={{
          width: 66,
          height: 66,
          borderRadius: 20,
          backgroundColor: COLORS.cyan,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <svg width={40} height={40} viewBox="0 0 40 40">
          <path
            d="M8 21 L17 30 L33 11"
            fill="none"
            stroke={COLORS.ink}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={40}
            strokeDashoffset={40 * (1 - check)}
          />
        </svg>
      </div>
      <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 46, color: COLORS.white }}>{label}</div>
    </div>
  );
};

export const Step1: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ padding: "130px 90px 100px" }}>
      <StepHeader step={1} color={COLORS.cyan} />
      <div style={{ marginTop: 44 }}>
        <Words
          text="Define los"
          start={6}
          style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 100, lineHeight: 1.05, color: COLORS.white }}
        />
        <Highlight text="criterios" start={12} color={COLORS.cyan} textColor={COLORS.ink} fontSize={110} />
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
        Alinéalos con los resultados de aprendizaje de la tarea.
      </div>
      <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 20 }}>
        <Criterion label="Argumentación" start={30} />
        <Criterion label="Uso de fuentes" start={38} />
        <Criterion label="Estructura y redacción" start={46} />
      </div>
    </AbsoluteFill>
  );
};
