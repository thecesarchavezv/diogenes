import React from "react";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import "./fonts";
import { Intro } from "./scenes/Intro";
import { Outro } from "./scenes/Outro";
import { Step1 } from "./scenes/Step1";
import { Step2 } from "./scenes/Step2";
import { Step3 } from "./scenes/Step3";

// Scenes: 80 + 110 + 110 + 110 + 80 = 490 frames, minus 4 transitions × 10 = 450 (15 s at 30 fps).
export const RubricaVideo: React.FC = () => {
  return (
    <TransitionSeries name="Escenas">
      <TransitionSeries.Sequence name="Intro" durationInFrames={80}>
        <Intro />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={linearTiming({ durationInFrames: 10 })}
      />
      <TransitionSeries.Sequence name="Paso 1 · Criterios" durationInFrames={110}>
        <Step1 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: 10 })}
      />
      <TransitionSeries.Sequence name="Paso 2 · Niveles" durationInFrames={110}>
        <Step2 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: 10 })}
      />
      <TransitionSeries.Sequence name="Paso 3 · Ponderación" durationInFrames={110}>
        <Step3 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 10 })}
      />
      <TransitionSeries.Sequence name="Cierre" durationInFrames={80}>
        <Outro />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
