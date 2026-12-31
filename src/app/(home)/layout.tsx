import { JetBrains_Mono, Space_Grotesk } from "next/font/google";

/** Faces that pair with the pixel travel scene and stay easy to read: Space Grotesk (bold) for headings,
 *  JetBrains Mono for short labels. Body text stays in Work Sans (set on <body>). */
const display = Space_Grotesk({ variable: "--font-display-face", subsets: ["latin"], weight: ["700"] });
const label = JetBrains_Mono({ variable: "--font-label-face", subsets: ["latin"], weight: ["500"] });

export default function JourneyLayout({ children }: { children: React.ReactNode }) {
  // Keyboard focus: a 3px ring in ink on light screens; dark screens set --ring to cream. Selection uses the scene's
  // amber with ink text.
  return (
    <div
      className={`${display.variable} ${label.variable} [--ring:#22203a] selection:bg-[#f0b63c] selection:text-[#22203a] [&_:focus-visible]:outline-[3px] [&_:focus-visible]:outline-offset-[3px] [&_:focus-visible]:outline-(--ring) [&_:focus-visible]:outline-solid`}
    >
      {children}
    </div>
  );
}
