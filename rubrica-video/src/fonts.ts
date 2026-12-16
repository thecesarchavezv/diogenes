import { loadFont as loadDisplay } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadBody } from "@remotion/google-fonts/PlusJakartaSans";

// Titles: "Bricolage Grotesque". Body text: "Plus Jakarta Sans".
export const DISPLAY = loadDisplay("normal", { weights: ["700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily;
export const BODY = loadBody("normal", { weights: ["500", "700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily;
