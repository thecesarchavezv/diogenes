import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { DISPLAY } from "../fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 0 → 1 with a soft ease-out.
export const ease = (frame: number, start: number, dur = 16) =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

// 0 → 1 with a small overshoot, for things that pop in.
export const pop = (frame: number, start: number, dur = 18) =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });

// Style for an element rising into place.
export const rise = (frame: number, start: number, distance = 40): React.CSSProperties => {
  const t = ease(frame, start, 18);
  return { opacity: t, translate: `0px ${(1 - t) * distance}px` };
};

// A title line revealed word by word.
export const Words: React.FC<{
  readonly text: string;
  readonly start: number;
  readonly stagger?: number;
  readonly style?: React.CSSProperties;
}> = ({ text, start, stagger = 3, style }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", columnGap: "0.26em", ...style }}>
      {text.split(" ").map((w, i) => {
        const t = ease(frame, start + i * stagger, 16);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: t,
              translate: `0px ${(1 - t) * 0.5}em`,
              filter: `blur(${(1 - t) * 8}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

// A keyword with a marker highlight that sweeps in behind it.
export const Highlight: React.FC<{
  readonly text: string;
  readonly start: number;
  readonly color: string;
  readonly textColor: string;
  readonly fontSize: number;
}> = ({ text, start, color, textColor, fontSize }) => {
  const frame = useCurrentFrame();
  const sweep = ease(frame, start + 6, 14);
  const t = pop(frame, start, 18);
  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        fontFamily: DISPLAY,
        fontWeight: 800,
        fontSize,
        lineHeight: 1.05,
        color: textColor,
        padding: "0 0.18em",
        opacity: Math.min(1, t * 1.5),
        scale: String(0.85 + 0.15 * t),
        rotate: "-2deg",
        transformOrigin: "left center",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "0.08em 0 0.02em 0",
          backgroundColor: color,
          borderRadius: "0.2em",
          transformOrigin: "left center",
          scale: `${sweep} 1`,
          zIndex: 0,
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{text}</span>
    </div>
  );
};
