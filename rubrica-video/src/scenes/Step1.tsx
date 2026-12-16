import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { ProgressDots } from "./ProgressDots";

export const Step1: React.FC = () => {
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
          backgroundColor: "#2EC4B6",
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
        1
      </Interactive.Div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Interactive.Div
            name="Etiqueta de paso"
            style={{ fontSize: 36, fontWeight: 600, letterSpacing: 5, color: "#2EC4B6" }}
          >
            PASO 1 DE 3
          </Interactive.Div>
          <ProgressDots active={1} color="#2EC4B6" />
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
        Define los criterios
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
        Alinéalos con los resultados de aprendizaje de la tarea.
      </Interactive.Div>

      <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 20 }}>
        <Interactive.Div
          name="Criterio 1"
          style={{
            padding: "24px 40px",
            borderRadius: 28,
            backgroundColor: "rgba(46,196,182,0.16)",
            borderLeft: "14px solid #2EC4B6",
            color: "#FFFFFF",
            fontSize: 46,
            fontWeight: 600,
            opacity: interpolate(frame, [30, 42], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(frame, [30, 48], ["-120px 0px", "0px 0px"], {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          Argumentación
        </Interactive.Div>
        <Interactive.Div
          name="Criterio 2"
          style={{
            padding: "24px 40px",
            borderRadius: 28,
            backgroundColor: "rgba(46,196,182,0.16)",
            borderLeft: "14px solid #2EC4B6",
            color: "#FFFFFF",
            fontSize: 46,
            fontWeight: 600,
            opacity: interpolate(frame, [38, 50], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(frame, [38, 56], ["-120px 0px", "0px 0px"], {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          Uso de fuentes
        </Interactive.Div>
        <Interactive.Div
          name="Criterio 3"
          style={{
            padding: "24px 40px",
            borderRadius: 28,
            backgroundColor: "rgba(46,196,182,0.16)",
            borderLeft: "14px solid #2EC4B6",
            color: "#FFFFFF",
            fontSize: 46,
            fontWeight: 600,
            opacity: interpolate(frame, [46, 58], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(frame, [46, 64], ["-120px 0px", "0px 0px"], {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          Estructura y redacción
        </Interactive.Div>
      </div>

    </AbsoluteFill>
  );
};
