// Single source of truth for scene timing, so the narration, the lip-sync
// and the professor's gestures stay in step with the scenes.
// Each scene's `from` is where it starts sliding in; `dur` is its
// TransitionSeries duration (it overlaps the next scene by TRANSITION frames).
export const TRANSITION = 10;
export const VOICE_DELAY = 6;

export const SCENES = {
  intro: { from: 0, dur: 107 },
  p1: { from: 97, dur: 125 },
  p2: { from: 212, dur: 97 },
  p3: { from: 299, dur: 94 },
  outro: { from: 383, dur: 67 },
} as const;

export type SceneId = keyof typeof SCENES;
export const SCENE_IDS: SceneId[] = ["intro", "p1", "p2", "p3", "outro"];

// Frame (in the whole video) where each narration clip starts.
export const voiceFrom = (id: SceneId) => SCENES[id].from + VOICE_DELAY;
