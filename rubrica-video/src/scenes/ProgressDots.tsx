import React from "react";

// Decorative step indicator: plain HTML, not edited independently.
export const ProgressDots: React.FC<{ readonly active: number; readonly color: string }> = ({
  active,
  color,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 140,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        gap: 24,
      }}
    >
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          style={{
            width: n === active ? 96 : 28,
            height: 28,
            borderRadius: 14,
            backgroundColor: n <= active ? color : "rgba(255,255,255,0.18)",
          }}
        />
      ))}
    </div>
  );
};
