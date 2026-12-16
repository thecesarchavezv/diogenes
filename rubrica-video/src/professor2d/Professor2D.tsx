import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { mouthAt } from "../lipsync";
import { SCENES, voiceFrom } from "../timing";

// Flat 2D illustration of a contemporary professor: camel blazer with suede
// elbow patches, white tee, rolled jeans, white sneakers, hair pulled back
// into a top bun, and a full groomed beard. Every motion is computed from the
// frame (gestures, blinks, head moves, and a mouth driven by the narration).

const K = {
  skin: "#C98B62",
  skinShade: "#AE7049",
  hair: "#33241B",
  hairHi: "#4C3628",
  blazer: "#C8925A",
  blazerShade: "#A8733F",
  lapel: "#B37C46",
  patch: "#6B3F22",
  tee: "#FFFFFF",
  teeShade: "#E4DEF0",
  jeans: "#2E5C9E",
  jeansShade: "#234A82",
  cuff: "#5D89CB",
  shoe: "#FFFFFF",
  sole: "#D9D4E6",
  mouth: "#5A1E26",
  tongue: "#E3657E",
  tie: "#FF4D8D",
  pocket: "#FFD60A",
};

type Key = readonly [number, number];
const track = (frame: number, keys: Key[]) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) },
  );

const Arm: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly out: 1 | -1;
  readonly sh: number;
  readonly el: number;
  readonly point: number;
}> = ({ x, y, out, sh, el, point }) => (
  <g transform={`translate(${x} ${y}) rotate(${sh})`}>
    <line x1={0} y1={0} x2={0} y2={140} stroke={K.blazer} strokeWidth={56} strokeLinecap="round" />
    <line x1={out * 16} y1={14} x2={out * 14} y2={136} stroke={K.blazerShade} strokeWidth={12} strokeLinecap="round" />
    <g transform={`translate(0 140) rotate(${el})`}>
      <line x1={0} y1={0} x2={0} y2={116} stroke={K.blazer} strokeWidth={50} strokeLinecap="round" />
      <line x1={out * 14} y1={6} x2={out * 12} y2={108} stroke={K.blazerShade} strokeWidth={11} strokeLinecap="round" />
      <line x1={0} y1={112} x2={0} y2={128} stroke={K.lapel} strokeWidth={52} />
      <g transform="translate(0 152)">
        <line x1={0} y1={8} x2={0} y2={8 + 30 * point} stroke={K.skin} strokeWidth={15} strokeLinecap="round" />
        <ellipse cx={0} cy={0} rx={22} ry={25} fill={K.skin} />
        <ellipse cx={-out * 19} cy={-6} rx={8} ry={14} fill={K.skin} transform={`rotate(${out * 25} ${-out * 19} -6)`} />
        <path d={`M ${out * 14} 6 Q ${out * 10} 18 0 22`} stroke={K.skinShade} strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
    </g>
    {/* suede elbow patch on the outer side of the joint */}
    <ellipse cx={out * 15} cy={140} rx={17} ry={27} fill={K.patch} />
    <ellipse cx={out * 15} cy={140} rx={12} ry={21} fill="none" stroke="#8A5631" strokeWidth={2} strokeDasharray="4 4" />
  </g>
);

const Head: React.FC<{
  readonly open: number;
  readonly wide: number;
  readonly blink: number;
  readonly brow: number;
  readonly look: number;
}> = ({ open, wide, blink, brow, look }) => {
  const fx = -7 * look; // features shift a little when he looks at the text
  const eyeRy = 8.5 * (1 - 0.9 * blink);
  const mouthOpen = open > 0.12;
  return (
    <g>
      {/* bun with a pink hair tie */}
      <circle cx={214} cy={50} r={28} fill={K.hair} />
      <path d="M198 44 Q214 30 230 46" stroke={K.hairHi} strokeWidth={4} fill="none" strokeLinecap="round" />
      <rect x={198} y={68} width={32} height={11} rx={5.5} fill={K.tie} />
      {/* ears */}
      <ellipse cx={149} cy={160} rx={13} ry={19} fill={K.skin} />
      <ellipse cx={271} cy={160} rx={13} ry={19} fill={K.skin} />
      <ellipse cx={151} cy={161} rx={5} ry={9} fill={K.skinShade} />
      <ellipse cx={269} cy={161} rx={5} ry={9} fill={K.skinShade} />
      {/* face */}
      <ellipse cx={210} cy={152} rx={62} ry={73} fill={K.skin} />
      {/* hair pulled back */}
      <path
        d="M146 156 C138 98 168 72 210 72 C252 72 282 98 274 156 C268 130 258 118 242 112 C222 104 196 104 178 112 C162 118 152 134 146 156 Z"
        fill={K.hair}
      />
      <path d="M186 106 Q198 86 214 80" stroke={K.hairHi} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M232 106 Q236 90 228 80" stroke={K.hairHi} strokeWidth={4} fill="none" strokeLinecap="round" />
      <g transform={`translate(${fx} 0)`}>
        {/* full, groomed beard */}
        <path
          d="M150 150 C148 204 170 256 210 266 C250 256 272 204 270 150 C264 172 254 186 240 190 C228 182 192 182 180 190 C166 186 156 172 150 150 Z"
          fill={K.hair}
        />
        <path d="M176 222 Q190 240 206 246" stroke={K.hairHi} strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d="M244 222 Q232 238 216 244" stroke={K.hairHi} strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* mouth: smile when closed, opens with the voice */}
        {mouthOpen ? (
          <g>
            <ellipse cx={210} cy={209 + 5 * open} rx={15 + 5 * wide - 3 * open} ry={4 + 13 * open} fill={K.mouth} />
            <ellipse cx={210} cy={214 + 10 * open} rx={9} ry={3 + 4 * open} fill={K.tongue} />
            <rect x={200} y={205} width={20} height={4 + 2 * open} rx={2} fill="#FFFFFF" />
          </g>
        ) : (
          <path d="M196 206 Q210 216 224 206" stroke={K.mouth} strokeWidth={5} fill="none" strokeLinecap="round" />
        )}
        {/* mustache */}
        <path
          d="M180 196 C190 184 204 186 210 192 C216 186 230 184 240 196 C228 200 216 199 210 196 C204 199 192 200 180 196 Z"
          fill={K.hair}
        />
        {/* nose */}
        <path d="M208 150 Q201 172 210 178 Q218 181 222 174" stroke={K.skinShade} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* eyes */}
        <ellipse cx={186} cy={148} rx={7} ry={eyeRy} fill="#24170F" />
        <ellipse cx={234} cy={148} rx={7} ry={eyeRy} fill="#24170F" />
        <circle cx={188.5} cy={145} r={2.4 * (1 - blink)} fill="#FFFFFF" />
        <circle cx={236.5} cy={145} r={2.4 * (1 - blink)} fill="#FFFFFF" />
        {/* eyebrows lift for emphasis */}
        <g transform={`translate(0 ${-7 * brow})`}>
          <path d="M172 127 Q185 118 199 124" stroke={K.hair} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M221 124 Q235 118 248 127" stroke={K.hair} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

export const Professor2D: React.FC<{ readonly height: number }> = ({ height }) => {
  const frame = useCurrentFrame();
  const { open, wide } = mouthAt(frame);
  const beat = mouthAt(frame - 3).open;

  const p1 = SCENES.p1.from;
  const p2 = SCENES.p2.from;
  const p3 = SCENES.p3.from;
  const out = SCENES.outro.from;

  const enter = interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });

  // Right arm (viewer's left): waves, points at each step title, opens at the end.
  const pointKeys = (s: number, base: number, pt: number): Key[] => [
    [s + 2, base],
    [s + 14, pt],
    [s + 44, pt],
    [s + 60, base],
  ];
  const rSh = track(frame, [
    [0, 8], [16, 118], [70, 118], [86, 22],
    ...pointKeys(p1, 22, 138), ...pointKeys(p2, 22, 138), ...pointKeys(p3, 22, 138),
    [out + 4, 22], [out + 18, 52],
  ]);
  const waveAmt = track(frame, [[12, 0], [20, 1], [62, 1], [76, 0]]);
  const rEl =
    track(frame, [
      [0, -6], [16, 62], [70, 62], [86, -98],
      ...pointKeys(p1, -98, 6), ...pointKeys(p2, -98, 6), ...pointKeys(p3, -98, 6),
      [out + 4, -98], [out + 18, 30],
    ]) +
    waveAmt * 20 * Math.sin(frame * 0.55) -
    (1 - waveAmt) * 10 * beat;
  const point = Math.max(
    ...[p1, p2, p3].map((s) => track(frame, [[s + 6, 0], [s + 14, 1], [s + 44, 1], [s + 52, 0]])),
  );

  // Left arm (viewer's right): explains in rhythm with the voice, opens at the end.
  const lSh = track(frame, [[0, -8], [26, -20], [out + 4, -20], [out + 18, -52]]);
  const lEl = track(frame, [[0, 6], [26, 104], [out + 4, 104], [out + 18, -30]]) + 14 * beat;

  // Head: looks at the text while pointing, nods while talking.
  const look = Math.max(
    ...[p1, p2, p3].map((s) => track(frame, [[s + 2, 0], [s + 14, 1], [s + 44, 1], [s + 60, 0]])),
  );
  const headRot = -5 * look + 3 * Math.sin(frame / 22) + 3 * open;
  const blinkFrames = [44, 128, 196, 262, 336, 412];
  const blink = Math.max(0, ...blinkFrames.map((b) => 1 - Math.abs(frame - b) / 3));
  const brow = Math.max(
    0,
    ...[voiceFrom("intro"), p1, p2, p3, out].map((s) => track(frame, [[s + 4, 0], [s + 10, 1], [s + 26, 1], [s + 36, 0]])),
  );

  const bob = -4 * open + 2 * Math.sin(frame / 14);
  const sway = 1.2 * Math.sin(frame / 30);

  return (
    <svg
      viewBox="0 0 420 980"
      height={height}
      width={(height * 420) / 980}
      style={{ overflow: "visible" }}
    >
      {/* ground shadow */}
      <ellipse cx={210} cy={948} rx={150 - 10 * (1 - enter)} ry={18} fill="rgba(27,6,56,0.35)" opacity={enter} />

      <g transform={`translate(0 ${(1 - enter) * 760}) rotate(${sway} 210 940)`}>
        {/* legs: rolled jeans, a sliver of ankle, white sneakers */}
        <path d="M138 520 L282 520 L284 600 L136 600 Z" fill={K.jeans} />
        <path d="M138 540 L208 540 L200 892 L148 892 Z" fill={K.jeans} />
        <path d="M212 540 L282 540 L272 892 L220 892 Z" fill={K.jeans} />
        <path d="M188 560 L208 560 L200 892 L184 892 Z" fill={K.jeansShade} />
        <path d="M262 560 L282 540 L272 892 L256 892 Z" fill={K.jeansShade} />
        <rect x={144} y={858} width={60} height={30} rx={6} fill={K.cuff} />
        <rect x={216} y={858} width={60} height={30} rx={6} fill={K.cuff} />
        <rect x={156} y={886} width={38} height={14} fill={K.skinShade} />
        <rect x={226} y={886} width={38} height={14} fill={K.skinShade} />
        {/* sneakers */}
        <path d="M140 906 Q140 891 160 891 L196 891 Q206 891 208 903 L211 929 Q211 941 199 941 L116 941 Q102 941 104 928 Q108 911 140 906 Z" fill={K.sole} />
        <path d="M140 900 Q140 885 160 885 L196 885 Q206 885 208 897 L211 922 Q211 932 199 932 L118 932 Q104 932 106 920 Q110 905 140 900 Z" fill={K.shoe} />
        <path d="M280 906 Q280 891 260 891 L224 891 Q214 891 212 903 L209 929 Q209 941 221 941 L304 941 Q318 941 316 928 Q312 911 280 906 Z" fill={K.sole} />
        <path d="M280 900 Q280 885 260 885 L224 885 Q214 885 212 897 L209 922 Q209 932 221 932 L302 932 Q316 932 314 920 Q310 905 280 900 Z" fill={K.shoe} />
        <path d="M150 902 L176 898 M156 912 L182 908" stroke={K.sole} strokeWidth={4} strokeLinecap="round" />
        <path d="M270 902 L244 898 M264 912 L238 908" stroke={K.sole} strokeWidth={4} strokeLinecap="round" />

        <g transform={`translate(0 ${bob})`}>
          {/* white tee */}
          <path d="M166 262 L254 262 L264 566 L156 566 Z" fill={K.tee} />
          <path d="M232 280 L254 262 L264 566 L240 566 Z" fill={K.teeShade} />
          {/* blazer panels, open over the tee */}
          <path d="M180 260 Q140 264 112 288 Q98 302 102 334 L116 580 Q158 590 194 580 L184 432 Z" fill={K.blazer} />
          <path d="M240 260 Q280 264 308 288 Q322 302 318 334 L304 580 Q262 590 226 580 L236 432 Z" fill={K.blazer} />
          <path d="M102 334 L116 580 Q128 583 140 584 L126 330 Z" fill={K.blazerShade} />
          <path d="M318 334 L304 580 Q292 583 280 584 L294 330 Z" fill={K.blazerShade} />
          {/* lapels */}
          <path d="M180 260 L148 300 L168 330 L158 346 L184 432 Z" fill={K.lapel} />
          <path d="M240 260 L272 300 L252 330 L262 346 L236 432 Z" fill={K.lapel} />
          {/* pockets and a yellow pocket square */}
          <path d="M124 470 L172 468" stroke={K.blazerShade} strokeWidth={5} strokeLinecap="round" />
          <path d="M248 468 L296 470" stroke={K.blazerShade} strokeWidth={5} strokeLinecap="round" />
          <path d="M256 340 L266 322 L274 330 L282 320 L288 340 Z" fill={K.pocket} />
          <path d="M250 342 L294 338" stroke={K.blazerShade} strokeWidth={5} strokeLinecap="round" />
          {/* neck and tee collar */}
          <rect x={188} y={214} width={44} height={56} rx={12} fill={K.skin} />
          <path d="M188 240 Q210 256 232 240 L232 252 Q210 266 188 252 Z" fill={K.skinShade} />
          <path d="M184 262 Q210 290 236 262" stroke={K.teeShade} strokeWidth={9} fill="none" strokeLinecap="round" />

          <Arm x={302} y={298} out={1} sh={lSh} el={lEl} point={0} />
          <Arm x={118} y={298} out={-1} sh={rSh} el={rEl} point={point} />

          <g transform={`rotate(${headRot} 210 240)`}>
            <Head open={open} wide={wide} blink={blink} brow={brow} look={look} />
          </g>
        </g>
      </g>
    </svg>
  );
};
