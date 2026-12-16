import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F5B841",
        fontFamily: "Poppins",
        padding: "170px 90px 100px",
        justifyContent: "flex-start",
      }}
    >
      <Interactive.Div
        name="Consejo final"
        style={{
          fontSize: 104,
          fontWeight: 800,
          lineHeight: 1.08,
          color: "#0F1B2D",
          opacity: interpolate(frame, [4, 18], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [4, 24], ["0px 50px", "0px 0px"], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Compártela con tus estudiantes antes de la entrega
      </Interactive.Div>

      <Interactive.Div
        name="Resumen"
        style={{
          marginTop: 70,
          fontSize: 50,
          fontWeight: 600,
          lineHeight: 1.6,
          color: "#0F1B2D",
          opacity: interpolate(frame, [20, 34], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        1 · Criterios
        <br />
        2 · Niveles de desempeño
        <br />
        3 · Ponderación y validación
      </Interactive.Div>

      <Interactive.Div
        name="Cierre"
        style={{
          marginTop: 70,
          alignSelf: "flex-start",
          padding: "20px 44px",
          borderRadius: 60,
          backgroundColor: "#0F1B2D",
          color: "#F5B841",
          fontSize: 48,
          fontWeight: 600,
          scale: interpolate(frame, [34, 48], [0, 1], {
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Evalúa con claridad y equidad
      </Interactive.Div>
    </AbsoluteFill>
  );
};
