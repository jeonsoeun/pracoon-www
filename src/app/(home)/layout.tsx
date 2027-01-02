import { JetBrains_Mono, Silkscreen, Space_Grotesk } from "next/font/google";
import { journeyConfig as cfg } from "./config";

/** Faces that pair with the pixel travel scene and stay easy to read: Space Grotesk (bold) for headings,
 *  JetBrains Mono for short labels. Body text stays in Work Sans (set on <body>). */
const display = Space_Grotesk({ variable: "--font-display-face", subsets: ["latin"], weight: ["700"] });
const label = JetBrains_Mono({ variable: "--font-label-face", subsets: ["latin"], weight: ["500"] });
/** A pixel face for the loading line and the motto at the bottom of the page. */
const pixel = Silkscreen({ variable: "--font-pixel-face", subsets: ["latin"], weight: ["400"] });

export default function JourneyLayout({ children }: { children: React.ReactNode }) {
  // Keyboard focus: a 3px ring in ink on light screens; dark screens set --ring to cream. Selection uses the scene's
  // amber with ink text.
  // --scene-h is the travel scene's height; the Top button and every screen's bottom padding follow it. Phones
  // (below `sm`, the same 640 px as cfg.mobile.below) get the shorter height.
  return (
    <div
      style={{
        ["--scene-h-wide" as string]: `max(${cfg.sceneMinPx}px, ${cfg.sceneHeight})`,
        ["--scene-h-phone" as string]: `${cfg.mobile.sceneHeightPx}px`,
      }}
      className={`${display.variable} ${label.variable} ${pixel.variable} [--scene-h:var(--scene-h-wide)] max-sm:[--scene-h:var(--scene-h-phone)] [--ring:#22203a] selection:bg-[#f0b63c] selection:text-[#22203a] [&_:focus-visible]:outline-[3px] [&_:focus-visible]:outline-offset-[3px] [&_:focus-visible]:outline-(--ring) [&_:focus-visible]:outline-solid`}
    >
      {children}
    </div>
  );
}
