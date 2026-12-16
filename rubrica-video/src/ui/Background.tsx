import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

// Shared animated backdrop: purple–magenta gradient, drifting colour blobs,
// a faint dot grid and a few floating shapes.
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = (speed: number, amp: number, phase = 0) => Math.sin(frame / speed + phase) * amp;

  const blobs = [
    { color: "#4CC9F0", size: 760, x: -260, y: 980, sx: 50, sy: 40, p: 0, o: 0.55 },
    { color: "#FF4D8D", size: 820, x: 520, y: -220, sx: 44, sy: 56, p: 1.3, o: 0.6 },
    { color: "#FF8A3D", size: 620, x: 560, y: 1380, sx: 38, sy: 48, p: 2.1, o: 0.45 },
    { color: "#7B2FF7", size: 700, x: -200, y: 260, sx: 60, sy: 42, p: 3.2, o: 0.55 },
  ];

  const shapes = [
    { kind: "ring", x: 930, y: 230, size: 90, color: "#FFD60A", p: 0 },
    { kind: "plus", x: 70, y: 980, size: 60, color: "#4CC9F0", p: 1.5 },
    { kind: "dot", x: 980, y: 900, size: 28, color: "#7CF0A6", p: 2.4 },
    { kind: "ring", x: 120, y: 1760, size: 70, color: "#FF4D8D", p: 3.1 },
  ];

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(165deg, #2A0A5E 0%, #5B12A8 42%, #B5179E 78%, #F72585 100%)",
        overflow: "hidden",
      }}
    >
      {blobs.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x + drift(b.sx, 60, b.p),
            top: b.y + drift(b.sy, 70, b.p + 1),
            width: b.size,
            height: b.size,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${b.color} 0%, transparent 68%)`,
            opacity: b.o,
            filter: "blur(30px)",
          }}
        />
      ))}

      {/* faint dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 2px, transparent 2px)",
          backgroundSize: "54px 54px",
          maskImage: "linear-gradient(180deg, rgba(0,0,0,0.9), rgba(0,0,0,0.15))",
        }}
      />

      {shapes.map((s, i) => {
        const y = s.y + drift(36, 18, s.p);
        const rot = frame * 0.8 + s.p * 40;
        const common: React.CSSProperties = {
          position: "absolute",
          left: s.x - s.size / 2,
          top: y - s.size / 2,
          width: s.size,
          height: s.size,
          rotate: `${rot}deg`,
          opacity: 0.85,
        };
        if (s.kind === "ring") {
          return <div key={i} style={{ ...common, borderRadius: "50%", border: `10px solid ${s.color}` }} />;
        }
        if (s.kind === "dot") {
          return <div key={i} style={{ ...common, borderRadius: "50%", backgroundColor: s.color }} />;
        }
        return (
          <div key={i} style={common}>
            <div style={{ position: "absolute", left: "38%", top: 0, width: "24%", height: "100%", borderRadius: 8, backgroundColor: s.color }} />
            <div style={{ position: "absolute", top: "38%", left: 0, height: "24%", width: "100%", borderRadius: 8, backgroundColor: s.color }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
