import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { ProgressDots } from "./ProgressDots";

// One performance level: label on top, a bar that grows to its share of the width.
const LevelBar: React.FC<{
  readonly label: string;
  readonly points: string;
  readonly widthPct: number;
  readonly start: number;
}> = ({ label, points, widthPct, start }) => {
  const frame = useCurrentFrame();
  const grow = interpolate(frame, [start, start + 18], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ opacity: Math.min(1, grow * 2) }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          color: "#FFFFFF",
          fontSize: 40,
          fontWeight: 600,
          marginBottom: 8,
        }}
      >
        <span>{label}</span>
        <span style={{ color: "#FF6B6B" }}>{points}</span>
      </div>
      <div
        style={{
          height: 30,
          borderRadius: 15,
          backgroundColor: "rgba(255,255,255,0.12)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${widthPct * grow}%`,
            borderRadius: 22,
            backgroundColor: "#FF6B6B",
          }}
        />
      </div>
    </div>
  );
};

export const Step2: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0F1B2D",
        fontFamily: "Poppins",
        padding: "120px 90px 100px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
      <Interactive.Div
        name="Número de paso"
        style={{
          width: 130,
          height: 130,
          borderRadius: 65,
          backgroundColor: "#FF6B6B",
          color: "#0F1B2D",
          fontSize: 84,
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
        2
      </Interactive.Div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Interactive.Div
            name="Etiqueta de paso"
            style={{ fontSize: 36, fontWeight: 600, letterSpacing: 5, color: "#FF6B6B" }}
          >
            PASO 2 DE 3
          </Interactive.Div>
          <ProgressDots active={2} color="#FF6B6B" />
        </div>
      </div>

      <Interactive.Div
        name="Título"
        style={{
          marginTop: 40,
          fontSize: 90,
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
        Describe los niveles de desempeño
      </Interactive.Div>

      <Interactive.Div
        name="Explicación"
        style={{
          marginTop: 22,
          fontSize: 44,
          fontWeight: 400,
          lineHeight: 1.3,
          color: "rgba(255,255,255,0.82)",
          opacity: interpolate(frame, [16, 30], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Usa 3 o 4 niveles con descriptores observables.
      </Interactive.Div>

      <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 20 }}>
        <LevelBar label="Excelente" points="4 pts" widthPct={100} start={30} />
        <LevelBar label="Satisfactorio" points="3 pts" widthPct={75} start={37} />
        <LevelBar label="En desarrollo" points="2 pts" widthPct={50} start={44} />
        <LevelBar label="Insuficiente" points="1 pt" widthPct={25} start={51} />
      </div>

    </AbsoluteFill>
  );
};
