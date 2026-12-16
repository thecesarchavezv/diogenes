import React from "react";
import { useCurrentFrame } from "remotion";
import { BODY, DISPLAY } from "../fonts";
import { COLORS } from "../theme";
import { ease, pop } from "./anim";

// "01 · PASO 1 DE 3" with a segmented progress bar.
export const StepHeader: React.FC<{ readonly step: number; readonly color: string }> = ({ step, color }) => {
  const frame = useCurrentFrame();
  const t = pop(frame, 0, 18);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <div
        style={{
          width: 124,
          height: 124,
          borderRadius: 38,
          backgroundColor: color,
          color: COLORS.ink,
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 16px 40px ${color}66`,
          scale: String(t),
          rotate: `${(1 - t) * -30 - 6}deg`,
        }}
      >
        0{step}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, opacity: ease(frame, 4, 14) }}>
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: COLORS.white }}>
          PASO {step} DE 3
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              style={{
                width: 92,
                height: 12,
                borderRadius: 6,
                backgroundColor: "rgba(255,255,255,0.22)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: n < step ? "100%" : n === step ? `${ease(frame, 8, 20) * 100}%` : "0%",
                  backgroundColor: n === step ? color : COLORS.white,
                  borderRadius: 6,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
