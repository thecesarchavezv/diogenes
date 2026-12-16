import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BODY, DISPLAY } from "../fonts";
import { COLORS, glass } from "../theme";
import { ease, pop, rise, Words } from "../ui/anim";

const COLS = ["Criterio", "4", "3", "2"];
const ROW_COLORS = [COLORS.cyan, COLORS.yellow, COLORS.mint];

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const word = pop(frame, 12, 20);
  const badge = pop(frame, 30, 18);

  return (
    <AbsoluteFill style={{ padding: "150px 90px 100px", fontFamily: BODY }}>
      <div
        style={{
          ...glass,
          alignSelf: "flex-start",
          borderRadius: 60,
          padding: "14px 30px",
          fontWeight: 800,
          fontSize: 32,
          letterSpacing: 5,
          color: COLORS.white,
          ...rise(frame, 0, 30),
        }}
      >
        EVALUACIÓN UNIVERSITARIA
      </div>

      <Words
        text="¿Cómo crear una"
        start={4}
        style={{ marginTop: 44, fontFamily: DISPLAY, fontWeight: 800, fontSize: 96, lineHeight: 1.05, color: COLORS.white }}
      />
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 200,
          lineHeight: 1.0,
          margin: "18px 0 10px -6px",
          color: COLORS.yellow,
          textShadow: "0 18px 50px rgba(255,214,10,0.35)",
          opacity: Math.min(1, word * 1.4),
          scale: String(0.7 + 0.3 * word),
          rotate: `${-4 + (1 - word) * -8}deg`,
          transformOrigin: "left center",
        }}
      >
        rúbrica
      </div>
      <Words
        text="de evaluación?"
        start={20}
        style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 96, lineHeight: 1.05, color: COLORS.white }}
      />

      <div
        style={{
          marginTop: 40,
          alignSelf: "flex-start",
          padding: "16px 40px",
          borderRadius: 60,
          backgroundColor: COLORS.pink,
          color: COLORS.white,
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 58,
          boxShadow: "0 18px 40px rgba(255,77,141,0.45)",
          scale: String(badge),
          rotate: `${-5 + (1 - badge) * 20}deg`,
        }}
      >
        en 3 pasos ✦
      </div>

      {/* Mini rubric table that fills in, bottom left */}
      <div
        style={{
          ...glass,
          position: "absolute",
          left: 70,
          top: 1150,
          width: 520,
          padding: 26,
          display: "grid",
          gridTemplateColumns: "1.8fr 1fr 1fr 1fr",
          gap: 12,
          rotate: "-3deg",
          ...rise(frame, 26, 60),
        }}
      >
        {COLS.map((c, i) => (
          <div
            key={c}
            style={{
              height: 56,
              borderRadius: 14,
              backgroundColor: "rgba(255,255,255,0.2)",
              color: COLORS.white,
              fontWeight: 800,
              fontSize: i === 0 ? 26 : 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {c}
          </div>
        ))}
        {ROW_COLORS.flatMap((color, r) =>
          [0, 1, 2, 3].map((c) => {
            const t = pop(frame, 34 + r * 6 + c * 3, 14);
            return (
              <div
                key={`${r}-${c}`}
                style={{
                  height: 70,
                  borderRadius: 14,
                  backgroundColor: c === 0 ? color : `${color}${["", "CC", "88", "44"][c]}`,
                  scale: String(t),
                  opacity: t,
                }}
              />
            );
          }),
        )}
      </div>

      {/* sparkle next to the table */}
      <div
        style={{
          position: "absolute",
          left: 560,
          top: 1110,
          fontSize: 70,
          color: COLORS.yellow,
          opacity: ease(frame, 50, 10),
          rotate: `${frame * 2}deg`,
        }}
      >
        ✦
      </div>
    </AbsoluteFill>
  );
};
