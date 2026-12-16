import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { ProgressDots } from "./ProgressDots";

// One weighted criterion row; the percentage counts up as it enters.
const WeightRow: React.FC<{
  readonly label: string;
  readonly weight: number;
  readonly start: number;
}> = ({ label, weight, start }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [start, start + 18], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "30px 40px",
        borderRadius: 26,
        backgroundColor: "rgba(139,124,246,0.16)",
        color: "#FFFFFF",
        fontSize: 50,
        fontWeight: 600,
        opacity: t,
        translate: `0px ${(1 - t) * 40}px`,
      }}
    >
      <span>{label}</span>
      <span style={{ color: "#B9AEFF", fontWeight: 800 }}>{Math.round(weight * t)}%</span>
    </div>
  );
};

export const Step3: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0F1B2D",
        fontFamily: "Poppins",
        padding: "230px 90px 100px",
      }}
    >
      <Interactive.Div
        name="Número de paso"
        style={{
          width: 170,
          height: 170,
          borderRadius: 85,
          backgroundColor: "#8B7CF6",
          color: "#0F1B2D",
          fontSize: 110,
          fontWeight: 800,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          scale: interpolate(frame, [0, 16], [0, 1], {
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        3
      </Interactive.Div>

      <Interactive.Div
        name="Título"
        style={{
          marginTop: 60,
          fontSize: 104,
          fontWeight: 800,
          lineHeight: 1.05,
          color: "#FFFFFF",
          opacity: interpolate(frame, [6, 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [6, 26], ["0px 50px", "0px 0px"], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Pondera y valida
      </Interactive.Div>

      <Interactive.Div
        name="Explicación"
        style={{
          marginTop: 32,
          fontSize: 50,
          fontWeight: 400,
          lineHeight: 1.3,
          color: "rgba(255,255,255,0.82)",
          opacity: interpolate(frame, [16, 30], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Asigna un peso a cada criterio y pruébala con un trabajo real.
      </Interactive.Div>

      <div style={{ marginTop: 70, display: "flex", flexDirection: "column", gap: 26 }}>
        <WeightRow label="Argumentación" weight={40} start={30} />
        <WeightRow label="Uso de fuentes" weight={35} start={37} />
        <WeightRow label="Estructura y redacción" weight={25} start={44} />
      </div>

      <Interactive.Div
        name="Total"
        style={{
          marginTop: 34,
          alignSelf: "flex-end",
          padding: "20px 44px",
          borderRadius: 60,
          backgroundColor: "#8B7CF6",
          color: "#0F1B2D",
          fontSize: 54,
          fontWeight: 800,
          scale: interpolate(frame, [62, 76], [0, 1], {
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Total = 100%
      </Interactive.Div>

      <ProgressDots active={3} color="#8B7CF6" />
    </AbsoluteFill>
  );
};
