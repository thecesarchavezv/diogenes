import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0F1B2D",
        fontFamily: "Poppins",
        padding: "150px 90px 100px",
        justifyContent: "flex-start",
      }}
    >
      {/* Decorative rubric grid that fills in cell by cell */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 18,
          width: 520,
          marginBottom: 90,
        }}
      >
        {Array.from({ length: 12 }).map((_, i) => {
          const appear = interpolate(frame, [4 + i * 2, 14 + i * 2], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
          const isHeader = i < 4;
          return (
            <div
              key={i}
              style={{
                height: isHeader ? 54 : 78,
                borderRadius: 16,
                backgroundColor: isHeader
                  ? "#F5B841"
                  : ["#2EC4B6", "#FF6B6B", "#8B7CF6"][Math.floor(i / 4) - 1],
                opacity: appear * (isHeader ? 1 : 0.85),
                scale: String(0.6 + appear * 0.4),
              }}
            />
          );
        })}
      </div>

      <Interactive.Div
        name="Etiqueta"
        style={{
          fontSize: 40,
          fontWeight: 600,
          letterSpacing: 6,
          color: "#F5B841",
          marginBottom: 28,
          opacity: interpolate(frame, [8, 22], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        EVALUACIÓN UNIVERSITARIA
      </Interactive.Div>

      <Interactive.Div
        name="Título"
        style={{
          fontSize: 118,
          fontWeight: 800,
          lineHeight: 1.05,
          color: "#FFFFFF",
          opacity: interpolate(frame, [12, 30], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [12, 34], ["0px 60px", "0px 0px"], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Cómo crear una rúbrica de evaluación
      </Interactive.Div>

      <Interactive.Div
        name="Píldora 3 pasos"
        style={{
          alignSelf: "flex-start",
          marginTop: 48,
          padding: "18px 44px",
          borderRadius: 60,
          backgroundColor: "#F5B841",
          color: "#0F1B2D",
          fontSize: 60,
          fontWeight: 800,
          scale: interpolate(frame, [30, 46], [0, 1], {
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        en 3 pasos
      </Interactive.Div>
    </AbsoluteFill>
  );
};
