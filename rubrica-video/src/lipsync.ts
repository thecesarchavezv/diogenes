import data from "./data/lipsync.json";
import { SCENE_IDS, voiceFrom } from "./timing";

type Clip = { open: number[]; wide: number[] };
const clips = data as Record<string, Clip>;

// Mouth openness (0–1) and width hint for a frame of the whole video.
export const mouthAt = (frame: number) => {
  for (const id of SCENE_IDS) {
    const clip = clips[id];
    const local = frame - voiceFrom(id);
    if (clip && local >= 0 && local < clip.open.length) {
      return { open: clip.open[local], wide: clip.wide[local] };
    }
  }
  return { open: 0, wide: 0 };
};
