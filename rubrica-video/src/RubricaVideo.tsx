import React from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, staticFile, Track } from "remotion";
import "./fonts";
import { Professor } from "./professor/Professor";
import { Intro } from "./scenes/Intro";
import { Outro } from "./scenes/Outro";
import { Step1 } from "./scenes/Step1";
import { Step2 } from "./scenes/Step2";
import { Step3 } from "./scenes/Step3";
import { SCENES, TRANSITION, voiceFrom } from "./timing";

// Scene durations live in timing.ts so the voice, lip-sync and gestures follow them.
// 107 + 125 + 97 + 94 + 67 = 490 frames, minus 4 transitions × 10 = 450 (15 s at 30 fps).
export const RubricaVideo: React.FC = () => {
  return (
    <>
      <TransitionSeries name="Escenas">
        <TransitionSeries.Sequence name="Intro" durationInFrames={SCENES.intro.dur}>
          <Intro />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: TRANSITION })}
        />
        <TransitionSeries.Sequence name="Paso 1 · Criterios" durationInFrames={SCENES.p1.dur}>
          <Step1 />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TRANSITION })}
        />
        <TransitionSeries.Sequence name="Paso 2 · Niveles" durationInFrames={SCENES.p2.dur}>
          <Step2 />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TRANSITION })}
        />
        <TransitionSeries.Sequence name="Paso 3 · Ponderación" durationInFrames={SCENES.p3.dur}>
          <Step3 />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION })}
        />
        <TransitionSeries.Sequence name="Cierre" durationInFrames={SCENES.outro.dur}>
          <Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* The professor stays on screen across all scenes, bottom right. */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 440, top: 1150, width: 640, height: 740 }}>
          <Professor width={640} height={740} />
        </div>
      </AbsoluteFill>

      <Track name="Voz">
        <Audio name="Voz intro" src={staticFile("voz/intro.wav")} from={voiceFrom("intro")} />
        <Audio name="Voz paso 1" src={staticFile("voz/p1.wav")} from={voiceFrom("p1")} />
        <Audio name="Voz paso 2" src={staticFile("voz/p2.wav")} from={voiceFrom("p2")} />
        <Audio name="Voz paso 3" src={staticFile("voz/p3.wav")} from={voiceFrom("p3")} />
        <Audio name="Voz cierre" src={staticFile("voz/outro.wav")} from={voiceFrom("outro")} />
      </Track>
    </>
  );
};
