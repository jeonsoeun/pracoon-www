"use client";

/**
 * The bottom screen of the journey page, below the university: where the trip starts. On a first visit it shows
 * "Loading my journey" while the page gets ready; when the trip starts it turns into the motto next to a pixel
 * portrait. Every other visit shows the motto straight away.
 *
 * The portrait is the traveller sprite from the travel scene (the same person with the chin-length bob), drawn large.
 * A photo can replace it later in the same square frame.
 */

import { useEffect, useRef } from "react";
import { drawSprite } from "./sprites";

const INK = "#22203a";
/** Blocks in the loading bar. They fill one by one over `fillMs`. */
const BLOCKS = 10;

const css = `
@keyframes motto-fill { from { background: transparent; } to { background: ${INK}; } }
@keyframes motto-dots { 0% { content: ""; } 25% { content: "."; } 50% { content: ".."; } 75%,100% { content: "..."; } }
@keyframes motto-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.motto-dots::after { content: "..."; animation: motto-dots 1.2s steps(1) infinite; }
@media (prefers-reduced-motion: reduce) { .motto-dots::after { animation: none; } }
`;

/** The traveller, idle, at 1 canvas pixel per sprite pixel; CSS scales it up with hard pixel edges. */
function Portrait() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      // girlIdle is 16 × 22 with its anchor between the feet (8, 22); the canvas adds a 4-px margin round it.
      drawSprite(ctx, "girlIdle", frame, 12, 26);
    };
    draw();
    if (reduce) return;
    const t = setInterval(() => {
      frame = (frame + 1) % 2;
      draw();
    }, 1000 / 3.5);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="grid aspect-square w-[min(100%,16rem)] place-items-end justify-items-center border-4 border-[#22203a] bg-[#fffaf0] shadow-[6px_6px_0_0_#22203a] sm:w-72">
      <canvas ref={ref} width={24} height={26} aria-hidden className="h-[92%] [image-rendering:pixelated]" />
    </div>
  );
}

export function Motto({ loading, fillMs }: { loading: boolean; fillMs: number }) {
  return (
    <>
      <style>{css}</style>
      {loading ? (
        <div role="status" className="grid justify-items-center gap-8 text-center text-[#22203a]">
          <p className="relative font-pixel text-[clamp(1.5rem,4vw,3rem)] leading-tight">
            Loading my journey
            {/* The dots hang off the end, so the words stay centred over the bar. */}
            <span aria-hidden className="motto-dots absolute left-full" />
          </p>
          <div aria-hidden className="flex gap-1.5 border-4 border-[#22203a] bg-[#fffaf0] p-1.5">
            {Array.from({ length: BLOCKS }, (_, i) => (
              <span
                key={i}
                className="size-4 sm:size-6"
                style={{ animation: `motto-fill 1ms steps(1) ${(i * fillMs) / BLOCKS}ms forwards` }}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-auto grid w-full max-w-[1600px] items-center justify-items-start gap-10 motion-safe:animate-[motto-in_400ms_ease-out] lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-16">
          <Portrait />
          <div className="grid gap-6 text-[#22203a]">
            <p className="font-label text-sm text-[#22203a]/75 sm:text-base">My motto</p>
            <h2 className="grid gap-[0.3em] font-pixel text-[clamp(1.5rem,2.8vw,3.25rem)] leading-[1.15]">
              <span>You only live once.</span>
              <span>Give it your best.</span>
            </h2>
            <p lang="ko" className="text-2xl leading-snug sm:text-3xl">
              한번 사는 인생, 최선을 다하자
            </p>
          </div>
        </div>
      )}
    </>
  );
}
