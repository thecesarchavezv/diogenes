import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { DoubleSide } from "three";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import lipsync from "../data/lipsync.json";
import { SCENES, SCENE_IDS, voiceFrom } from "../timing";

// Stylised 3D professor built from primitives: tweed blazer with elbow patches,
// white tee, rolled jeans, white sneakers, hair in a bun and a full beard.
// Every motion is computed from the current frame (gestures, blinks and a
// mouth driven by the narration's loudness), so it is not edited in Studio.

const C = {
  skin: "#D29C74",
  hair: "#4A3324",
  blazer: "#7E858C",
  lapel: "#6A7178",
  patch: "#6B4A33",
  tee: "#F4F4F2",
  jeans: "#34557F",
  cuff: "#6083AD",
  shoe: "#FAFAFA",
  sole: "#CDCDCD",
  mouth: "#5A1C1C",
  pocket: "#F5B841",
};

type Key = readonly [number, number];
const ease = Easing.inOut(Easing.sin);

// Piecewise animation over the whole video: keys are [frame, value] pairs.
const track = (frame: number, keys: Key[]) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease },
  );

type Clip = { open: number[]; wide: number[] };
const clips = lipsync as Record<string, Clip>;

const mouthAt = (frame: number) => {
  for (const id of SCENE_IDS) {
    const clip = clips[id];
    const local = frame - voiceFrom(id);
    if (clip && local >= 0 && local < clip.open.length) {
      return { open: clip.open[local], wide: clip.wide[local] };
    }
  }
  return { open: 0, wide: 0 };
};

const Mat: React.FC<{ readonly color: string; readonly rough?: number }> = ({
  color,
  rough = 0.75,
}) => <meshStandardMaterial color={color} roughness={rough} metalness={0} />;

type ArmPose = { shZ: number; shX: number; elX: number; elZ: number; wristX: number };

const Arm: React.FC<{ readonly side: 1 | -1; readonly pose: ArmPose }> = ({ side, pose }) => {
  const s = side;
  return (
    <group position={[s * 0.27, 1.43, 0]} rotation={[pose.shX, 0, pose.shZ]}>
      {/* shoulder cap */}
      <mesh>
        <sphereGeometry args={[0.078, 24, 16]} />
        <Mat color={C.blazer} />
      </mesh>
      {/* upper arm */}
      <mesh position={[0, -0.145, 0]}>
        <capsuleGeometry args={[0.066, 0.16, 8, 16]} />
        <Mat color={C.blazer} />
      </mesh>
      {/* elbow joint */}
      <group position={[0, -0.29, 0]} rotation={[pose.elX, 0, pose.elZ]}>
        {/* suede elbow patch on the outer back of the elbow */}
        <mesh position={[s * 0.05, -0.03, -0.03]} rotation={[0, s * 1.0, 0]} scale={[0.042, 0.07, 0.024]}>
          <sphereGeometry args={[1, 20, 14]} />
          <Mat color={C.patch} rough={1} />
        </mesh>
        {/* forearm */}
        <mesh position={[0, -0.13, 0]}>
          <capsuleGeometry args={[0.06, 0.15, 8, 16]} />
          <Mat color={C.blazer} />
        </mesh>
        {/* sleeve cuff */}
        <mesh position={[0, -0.245, 0]}>
          <cylinderGeometry args={[0.064, 0.064, 0.04, 20]} />
          <Mat color={C.lapel} />
        </mesh>
        {/* hand */}
        <group position={[0, -0.3, 0]} rotation={[pose.wristX, 0, 0]}>
          <mesh scale={[0.048, 0.058, 0.03]}>
            <sphereGeometry args={[1, 20, 14]} />
            <Mat color={C.skin} rough={0.6} />
          </mesh>
          {/* index finger */}
          <mesh position={[-s * 0.012, -0.065, 0.004]}>
            <capsuleGeometry args={[0.012, 0.04, 4, 8]} />
            <Mat color={C.skin} rough={0.6} />
          </mesh>
          {/* thumb */}
          <mesh position={[-s * 0.044, -0.012, 0.012]} rotation={[0, 0, -s * 0.6]}>
            <capsuleGeometry args={[0.013, 0.03, 4, 8]} />
            <Mat color={C.skin} rough={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const Head: React.FC<{
  readonly open: number;
  readonly wide: number;
  readonly blink: number;
  readonly brow: number;
}> = ({ open, wide, blink, brow }) => {
  return (
    <>
      {/* skull */}
      <mesh scale={[1, 1.08, 1]}>
        <sphereGeometry args={[0.14, 40, 32]} />
        <Mat color={C.skin} rough={0.6} />
      </mesh>
      {/* ears */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.138, 0.0, -0.01]} scale={[0.024, 0.045, 0.03]}>
          <sphereGeometry args={[1, 16, 12]} />
          <Mat color={C.skin} rough={0.6} />
        </mesh>
      ))}
      {/* hair: top cap, back of the head and a top bun */}
      <mesh rotation={[-0.2, 0, 0]} scale={[1.05, 1.12, 1.06]}>
        <sphereGeometry args={[0.142, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
        <Mat color={C.hair} rough={0.9} />
      </mesh>
      <mesh scale={[1.03, 1.1, 1.04]}>
        <sphereGeometry args={[0.142, 40, 24, Math.PI, Math.PI, 0, Math.PI * 0.62]} />
        <Mat color={C.hair} rough={0.9} />
      </mesh>
      <mesh position={[0, 0.15, -0.085]}>
        <sphereGeometry args={[0.072, 24, 16]} />
        <Mat color={C.hair} rough={0.9} />
      </mesh>
      <mesh position={[0, 0.118, -0.07]} rotation={[1.0, 0, 0]}>
        <torusGeometry args={[0.04, 0.009, 8, 20]} />
        <Mat color="#1A120C" />
      </mesh>
      {/* full, groomed beard wrapping the jaw, plus chin volume */}
      <mesh scale={[1.03, 1.08, 1.06]}>
        <sphereGeometry args={[0.142, 40, 20, 0, Math.PI, Math.PI * 0.6, Math.PI * 0.4]} />
        <meshStandardMaterial color={C.hair} roughness={0.95} side={DoubleSide} />
      </mesh>
      <mesh position={[0, -0.13, 0.06]} scale={[0.075, 0.06, 0.065]}>
        <sphereGeometry args={[1, 24, 16]} />
        <Mat color={C.hair} rough={0.95} />
      </mesh>
      {/* mustache */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.026, -0.032, 0.14]} rotation={[0, 0, s * 1.25]}>
          <capsuleGeometry args={[0.012, 0.03, 4, 8]} />
          <Mat color={C.hair} rough={0.95} />
        </mesh>
      ))}
      {/* mouth: opens with the narration's loudness */}
      <mesh
        position={[0, -0.062, 0.147]}
        scale={[0.032 * (1 + 0.25 * wide - 0.15 * open), 0.005 + 0.026 * open, 0.012]}
      >
        <sphereGeometry args={[1, 20, 14]} />
        <Mat color={C.mouth} rough={0.5} />
      </mesh>
      <mesh position={[0, -0.062 + 0.012 * open, 0.152]} scale={[0.022 * open, 0.006 * open, 0.008]}>
        <sphereGeometry args={[1, 12, 8]} />
        <Mat color="#F2EEE8" rough={0.4} />
      </mesh>
      {/* nose */}
      <mesh position={[0, 0.002, 0.142]} scale={[0.024, 0.032, 0.028]}>
        <sphereGeometry args={[1, 16, 12]} />
        <Mat color="#C88E66" rough={0.6} />
      </mesh>
      {/* eyes with blink, and eyebrows that lift for emphasis */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.05, 0.038, 0.122]}>
          <mesh scale={[0.021, 0.021 * (1 - 0.92 * blink), 0.012]}>
            <sphereGeometry args={[1, 16, 12]} />
            <Mat color="#FFFFFF" rough={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.01]} scale={[0.011, 0.011 * (1 - 0.92 * blink), 0.006]}>
            <sphereGeometry args={[1, 16, 12]} />
            <Mat color="#20140E" rough={0.3} />
          </mesh>
          <mesh position={[0, 0.036 + brow * 0.012, 0.008]} rotation={[0, 0, Math.PI / 2 - s * (0.1 + brow * 0.12)]}>
            <capsuleGeometry args={[0.009, 0.036, 4, 8]} />
            <Mat color={C.hair} rough={0.9} />
          </mesh>
        </group>
      ))}
    </>
  );
};

export const Professor: React.FC<{ readonly width: number; readonly height: number }> = ({
  width,
  height,
}) => {
  const frame = useCurrentFrame();
  const { open, wide } = mouthAt(frame);

  const p1 = SCENES.p1.from;
  const p2 = SCENES.p2.from;
  const p3 = SCENES.p3.from;
  const out = SCENES.outro.from;

  // Entrance: pops up from below the frame.
  const enter = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.6)),
  });

  // Right arm: waves in the intro, points at each step's title, opens in the outro.
  const pointKeys = (s: number, base: number, point: number): Key[] => [
    [s + 2, base],
    [s + 14, point],
    [s + 42, point],
    [s + 58, base],
  ];
  const rShZ = track(frame, [
    [0, -0.12], [16, -1.45], [70, -1.45], [84, -0.35],
    ...pointKeys(p1, -0.35, -2.25), ...pointKeys(p2, -0.35, -2.25), ...pointKeys(p3, -0.35, -2.25),
    [out + 4, -0.35], [out + 18, -0.95],
  ]);
  const rShX = track(frame, [
    [0, 0.05], [16, -0.15], [70, -0.15], [84, -0.3],
    ...pointKeys(p1, -0.3, -0.45), ...pointKeys(p2, -0.3, -0.45), ...pointKeys(p3, -0.3, -0.45),
    [out + 4, -0.3], [out + 18, -0.25],
  ]);
  const rElX = track(frame, [
    [0, -0.15], [16, 0], [70, 0], [84, -1.05],
    ...pointKeys(p1, -1.05, -0.15), ...pointKeys(p2, -1.05, -0.15), ...pointKeys(p3, -1.05, -0.15),
    [out + 4, -1.05], [out + 18, -0.7],
  ]);
  const waveAmt = track(frame, [[12, 0], [20, 1], [62, 1], [76, 0]]);
  const rElZ =
    track(frame, [[0, 0], [16, -1.5], [70, -1.5], [84, 0]]) +
    waveAmt * 0.38 * Math.sin(frame * 0.55);

  // Left arm: explaining gestures that beat with the voice, open in the outro.
  const beat = mouthAt(frame - 3).open;
  const lShZ = track(frame, [[0, 0.12], [24, 0.3], [out + 4, 0.3], [out + 18, 0.95]]);
  const lShX = track(frame, [[0, 0.05], [24, -0.35], [out + 4, -0.35], [out + 18, -0.25]]);
  const lElX = track(frame, [[0, -0.15], [24, -1.25], [out + 4, -1.25], [out + 18, -0.7]]) - 0.28 * beat;

  const right: ArmPose = { shZ: rShZ, shX: rShX, elX: rElX, elZ: rElZ, wristX: -0.2 };
  const left: ArmPose = { shZ: lShZ, shX: lShX, elX: lElX, elZ: 0, wristX: -0.35 - 0.2 * beat };

  // Head: looks toward the text while pointing, nods while talking.
  const lookAtText = Math.max(
    ...[p1, p2, p3].map((s) => track(frame, [[s + 2, 0], [s + 14, 1], [s + 42, 1], [s + 58, 0]])),
  );
  const headYaw = 0.22 - 0.5 * lookAtText;
  const headPitch = -0.12 * lookAtText + 0.09 * open + 0.03 * Math.sin(frame / 9);
  const headRoll = 0.05 * Math.sin(frame / 23);

  const blinkFrames = [44, 128, 196, 262, 336, 412];
  const blink = Math.max(0, ...blinkFrames.map((b) => 1 - Math.abs(frame - b) / 3));
  const brow = Math.max(
    0,
    ...[voiceFrom("intro"), p1, p2, p3, out].map((s) =>
      track(frame, [[s + 4, 0], [s + 10, 1], [s + 26, 1], [s + 36, 0]]),
    ),
  );

  const breathe = 1 + 0.008 * Math.sin(frame / 14);
  const sway = 0.02 * Math.sin(frame / 27);
  const talkBob = 0.012 * open;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      // R3F aims the default camera at the origin, so the body is lowered by 1 unit
      // and the camera sits at y = 0 to keep the view level.
      camera={{ fov: 30, position: [0, 0, 4.3], near: 0.1, far: 50 }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 4]} intensity={1.7} />
      <directionalLight position={[-4, 2, 3]} intensity={0.5} />
      <directionalLight position={[0, 3, -4]} intensity={1.4} color="#9CC9FF" />

      <group position={[0, -1.0 - 1.3 * (1 - enter) + talkBob, 0]} rotation={[0, -0.3, sway]}>
        {/* ground shadow */}
        <mesh position={[0, 0.002, 0.02]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.55, 1]}>
          <circleGeometry args={[0.42, 40]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.28} />
        </mesh>

        {/* sneakers */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.105, 0, 0.05]} rotation={[0, s * 0.12, 0]}>
            <mesh position={[0, 0.066, 0]} scale={[0.08, 0.06, 0.16]}>
              <sphereGeometry args={[1, 24, 16]} />
              <Mat color={C.shoe} rough={0.45} />
            </mesh>
            <mesh position={[0, 0.024, 0.002]} scale={[0.084, 0.024, 0.163]}>
              <sphereGeometry args={[1, 24, 12]} />
              <Mat color={C.sole} rough={0.6} />
            </mesh>
          </group>
        ))}

        {/* jeans with rolled cuffs */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.1, 0.52, 0]}>
              <capsuleGeometry args={[0.096, 0.68, 8, 16]} />
              <Mat color={C.jeans} rough={0.9} />
            </mesh>
            <mesh position={[s * 0.1, 0.16, 0]}>
              <cylinderGeometry args={[0.104, 0.104, 0.055, 20]} />
              <Mat color={C.cuff} rough={0.9} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.93, 0]} scale={[0.215, 0.13, 0.14]}>
          <sphereGeometry args={[1, 24, 16]} />
          <Mat color={C.jeans} rough={0.9} />
        </mesh>

        {/* torso: blazer body, white tee showing between the lapels */}
        <group position={[0, 1.24, 0]} scale={[1, breathe, 1]}>
          <mesh scale={[0.265, 0.35, 0.165]}>
            <sphereGeometry args={[1, 40, 28]} />
            <Mat color={C.blazer} rough={0.95} />
          </mesh>
          <mesh position={[0, 0.03, 0.014]} scale={[0.15, 0.32, 0.168]}>
            <sphereGeometry args={[1, 32, 24]} />
            <Mat color={C.tee} rough={0.8} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[s * 0.118, 0.06, 0.132]}
              rotation={[-0.15, s * 0.5, s * 0.22]}
              scale={[0.045, 0.2, 0.016]}
            >
              <sphereGeometry args={[1, 20, 14]} />
              <Mat color={C.lapel} rough={0.9} />
            </mesh>
          ))}
          {/* mustard pocket square */}
          <mesh position={[0.17, 0.13, 0.11]} rotation={[-0.1, 0.6, 0]}>
            <boxGeometry args={[0.05, 0.025, 0.012]} />
            <Mat color={C.pocket} rough={0.7} />
          </mesh>
        </group>

        {/* tee collar and neck */}
        <mesh position={[0, 1.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.062, 0.014, 10, 24]} />
          <Mat color={C.tee} />
        </mesh>
        <mesh position={[0, 1.63, 0]}>
          <cylinderGeometry args={[0.06, 0.064, 0.14, 20]} />
          <Mat color={C.skin} rough={0.6} />
        </mesh>

        <Arm side={-1} pose={right} />
        <Arm side={1} pose={left} />

        <group position={[0, 1.83, 0.015]} rotation={[headPitch, headYaw, headRoll]} scale={1.3}>
          <Head open={open} wide={wide} blink={blink} brow={brow} />
        </group>
      </group>
    </ThreeCanvas>
  );
};
