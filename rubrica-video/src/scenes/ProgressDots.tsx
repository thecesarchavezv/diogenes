import React from "react";

// Decorative step indicator: plain HTML, not edited independently.
export const ProgressDots: React.FC<{ readonly active: number; readonly color: string }> = ({
  active,
  color,
}) => {
  return (
    <div
      style={{
        display: "flex",
        gap: 16,
      }}
    >
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          style={{
            width: n === active ? 72 : 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: n <= active ? color : "rgba(255,255,255,0.18)",
          }}
        />
      ))}
    </div>
  );
};
