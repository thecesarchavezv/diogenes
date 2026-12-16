import React from "react";
import { Composition } from "remotion";
import { RubricaVideo } from "./RubricaVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RubricaVertical"
        component={RubricaVideo}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
