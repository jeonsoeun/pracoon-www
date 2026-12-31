"use client";

/**
 * The two Neowiz pixel pictures, animated like a game screen. Each scene is the still picture with a few of its
 * parts redrawn on top and moved: a part that moves first gets a patch of the flat background colour over its
 * original pixels, so it never shows twice. All positions are in the source picture's pixels (1254 × 1254) and
 * become percentages, so the scene scales with its frame.
 * The loops run only while the scene is on screen, and under reduced motion nothing moves (the still picture shows).
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

const S = 1254;
const pct = (v: number) => `${(v / S) * 100}%`;
type Rect = [x: number, y: number, w: number, h: number];

/** A piece of the picture, placed exactly over where it sits in the picture. */
function Crop({ src, r, className = "", style }: { src: string; r: Rect; className?: string; style?: CSSProperties }) {
  const [x, y, w, h] = r;
  return (
    <div
      aria-hidden
      className={`absolute overflow-hidden ${className}`}
      style={{ left: pct(x), top: pct(y), width: pct(w), height: pct(h), ...style }}
    >
      <Piece src={src} r={r} />
    </div>
  );
}

/** The picture shown through a box the size of `r`, so the box shows only that piece. */
function Piece({ src, r }: { src: string; r: Rect }) {
  const [x, y, w, h] = r;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a piece of a picture needs the raw image, offset by hand
    <img
      src={src}
      alt=""
      draggable={false}
      className="absolute max-w-none select-none"
      style={{ width: `${(S / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }}
    />
  );
}

/** A flat patch of background colour over a part's original pixels. */
function Patch({ r, bg }: { r: Rect; bg: string }) {
  const [x, y, w, h] = r;
  return <div aria-hidden className="absolute" style={{ left: pct(x), top: pct(y), width: pct(w), height: pct(h), background: bg }} />;
}

/** A small lit square drawn over a light, that switches off and on. */
function Led({ r, off, delay, className }: { r: Rect; off: string; delay: number; className: string }) {
  const [x, y, w, h] = r;
  return (
    <div
      aria-hidden
      className={`absolute ${className}`}
      style={{ left: pct(x), top: pct(y), width: pct(w), height: pct(h), background: off, animationDelay: `${delay}s` }}
    />
  );
}

/** Runs the scene's loops only while it is on screen. */
function useOnScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

/** Keyframes for both scenes. `data-run="1"` on the scene root starts them; reduced motion stops them. */
const css = `
.px-scene [class*="px-"] { animation-play-state: paused; }
.px-scene[data-run="1"] [class*="px-"] { animation-play-state: running; }
@media (prefers-reduced-motion: reduce) { .px-scene [class*="px-"] { animation: none !important; } }

@keyframes px-twinkle { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .25; transform: scale(.55); } }
.px-twinkle { animation: px-twinkle 2.6s ease-in-out infinite; }
@keyframes px-led { 0%,55% { opacity: 0; } 56%,100% { opacity: .85; } }
.px-led { animation: px-led 1.4s steps(1) infinite; }

/* Casino: one 5 s round. The lever is pulled, the reels spin and stop one by one, the wheel spins, coins hop. */
@keyframes px-lever { 0%,2% { transform: scaleY(1); } 6% { transform: scaleY(.45); } 12%,100% { transform: scaleY(1); } }
.px-lever { transform-origin: 50% 100%; animation: px-lever 5s ease-in-out infinite; }
@keyframes px-reel1 { 0%,7% { transform: translateY(0); animation-timing-function: cubic-bezier(.35,.1,.3,1); } 28%,100% { transform: translateY(-90%); } }
@keyframes px-reel2 { 0%,7% { transform: translateY(0); animation-timing-function: cubic-bezier(.35,.1,.3,1); } 36%,100% { transform: translateY(-90%); } }
@keyframes px-reel3 { 0%,7% { transform: translateY(0); animation-timing-function: cubic-bezier(.35,.1,.3,1); } 44%,100% { transform: translateY(-90%); } }
.px-reel1 { animation: px-reel1 5s infinite; }
.px-reel2 { animation: px-reel2 5s infinite; }
.px-reel3 { animation: px-reel3 5s infinite; }
@keyframes px-wheel { 0%,8% { transform: rotate(0); animation-timing-function: cubic-bezier(.15,.6,.25,1); } 78%,100% { transform: rotate(720deg); } }
.px-wheel { border-radius: 50%; animation: px-wheel 5s infinite; }
@keyframes px-hop { 0%,46% { transform: translateY(0); } 51% { transform: translateY(-38%); } 56% { transform: translateY(0); } 59% { transform: translateY(-12%); } 62%,100% { transform: translateY(0); } }
.px-hop { animation: px-hop 5s ease-in-out infinite; }
@keyframes px-bulb { 0%,49% { opacity: 0; } 50%,100% { opacity: .8; } }
.px-bulb { border-radius: 50%; animation: px-bulb .9s steps(1) infinite; }

/* AWS: one 6 s round of three steps. Every container moves up one slot per step; the top one goes into the cloud
   and comes back out of the rack, so the stack keeps climbing. One slot is 160 px, 141.6% of a container. */
@keyframes px-climb {
  0%, 21.7% { transform: translateY(0); animation-timing-function: ease-in-out; }
  33.3%, 55% { transform: translateY(-141.6%); animation-timing-function: ease-in-out; }
  66.7%, 88.3% { transform: translateY(-283.2%); animation-timing-function: ease-in; }
  94.15% { transform: translateY(-424.8%); }
  94.16% { transform: translateY(141.6%); animation-timing-function: ease-out; }
  100% { transform: translateY(0); }
}
.px-climb { animation: px-climb 6s infinite; }
`;

/** Twinkling sparkles: the original star is covered and redrawn, then pulses. */
function Sparkles({ src, bg, at }: { src: string; bg: string; at: [number, number][] }) {
  return at.map(([cx, cy], k) => {
    const r: Rect = [cx - 26, cy - 26, 52, 52];
    return (
      <div key={`${cx}-${cy}`}>
        <Patch r={r} bg={bg} />
        <Crop src={src} r={r} className="px-twinkle" style={{ animationDelay: `${-k * 0.7}s` }} />
      </div>
    );
  });
}

const CASINO = "/projects/blockchain-casino-pixel.jpg";
const CASINO_BG = "#ddeed9";
/** Each reel's window, and the symbol it rests on (the symbol's centre x). The reels show cherry, bell, gem. */
const reels = [
  { win: 513, rest: 513 },
  { win: 628, rest: 628 },
  { win: 744, rest: 744 },
];
const symbols = [513, 628, 744];
const REEL_Y = 523;
const REEL_H = 154;
const REEL_W = 90;

/** A reel strip: ten symbol tiles that start and end on the reel's own symbol, so the picture is unchanged at rest. */
function Reel({ k }: { k: number }) {
  const { win, rest } = reels[k];
  const others = symbols.filter((s) => s !== rest);
  const strip = [rest, ...Array.from({ length: 3 }, () => [others[0], others[1], rest]).flat()];
  return (
    <div
      aria-hidden
      className="absolute overflow-hidden"
      style={{ left: pct(win - REEL_W / 2), top: pct(REEL_Y), width: pct(REEL_W), height: pct(REEL_H) }}
    >
      <div className={`px-reel${k + 1}`}>
        {strip.map((cx, i) => (
          <div key={i} className="relative overflow-hidden" style={{ aspectRatio: `${REEL_W} / ${REEL_H}` }}>
            <Piece src={CASINO} r={[cx - REEL_W / 2, REEL_Y, REEL_W, REEL_H]} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Blockchain casino: lever, three reels, Big Wheel, chasing marquee bulbs, hopping coins and sparkles. */
export function CasinoScene({ alt, className = "" }: { alt: string; className?: string }) {
  const [ref, on] = useOnScreen();
  const bulbs: [number, number][] = [[472, 439], [516, 395], [561, 364], [627, 345], [692, 364], [737, 395], [782, 439]];
  const coins: Rect[] = [[486, 990, 96, 62], [672, 984, 124, 76]];
  const lever: Rect = [856, 430, 80, 145];
  return (
    <div ref={ref} data-run={on ? "1" : "0"} role="img" aria-label={alt} className={`px-scene relative aspect-square overflow-hidden ${className}`}>
      <style>{css}</style>
      {/* eslint-disable-next-line @next/next/no-img-element -- the base picture, the same file the moving pieces use */}
      <img src={CASINO} alt="" draggable={false} className="absolute inset-0 size-full select-none" />
      {/* Big Wheel: the inner disc turns under the static pointer and rim lights. */}
      <Crop src={CASINO} r={[88, 513, 244, 244]} className="px-wheel" />
      <Crop
        src={CASINO}
        r={[186, 450, 56, 84]}
        style={{ clipPath: "polygon(7% 0, 96% 0, 96% 56%, 50% 98%, 43% 98%, 0 56%)" }}
      />
      {[0, 1, 2].map((k) => (
        <Reel key={k} k={k} />
      ))}
      <Patch r={lever} bg={CASINO_BG} />
      <Crop src={CASINO} r={lever} className="px-lever" />
      {bulbs.map(([cx, cy], k) => (
        <Led key={k} r={[cx - 15, cy - 15, 30, 30]} off="#822d3b" delay={k % 2 ? -0.45 : 0} className="px-bulb" />
      ))}
      {coins.map((r, k) => (
        <div key={k}>
          <Patch r={r} bg={CASINO_BG} />
          <Crop src={CASINO} r={r} className="px-hop" style={{ animationDelay: `${k * 0.08}s` }} />
        </div>
      ))}
      <Sparkles src={CASINO} bg={CASINO_BG} at={[[366, 315], [304, 396], [968, 391], [1020, 470]]} />
    </div>
  );
}

const AWS = "/projects/pmang-aws-pixel.jpg";
const AWS_BG = "#dcecd6";
/** The three containers (top to bottom: red, amber, blue), one slot apart. */
const CONTAINER_X = 511;
const CONTAINER_W = 232;
const CONTAINER_H = 113;
const slots = [470, 630, 790];
/** Between the cloud's lower edge and the rack's top: containers show only here, so they rise out of the rack and
 *  disappear into the cloud. */
const LANE: [top: number, bottom: number] = [424, 924];

/** Pmang web services (its move to AWS): containers climb from the rack into the cloud, server lights blink, sparkles twinkle. */
export function AwsScene({ alt, className = "" }: { alt: string; className?: string }) {
  const [ref, on] = useOnScreen();
  const leds: Rect[] = [];
  [992, 1064, 1135].forEach((y) =>
    [[615, 23], [650, 23], [687, 21], [721, 22]].forEach(([x, w]) => leds.push([x, y, w, 19])),
  );
  const laneH = LANE[1] - LANE[0];
  return (
    <div ref={ref} data-run={on ? "1" : "0"} role="img" aria-label={alt} className={`px-scene relative aspect-square overflow-hidden ${className}`}>
      <style>{css}</style>
      {/* eslint-disable-next-line @next/next/no-img-element -- the base picture, the same file the moving pieces use */}
      <img src={AWS} alt="" draggable={false} className="absolute inset-0 size-full select-none" />
      {slots.map((y) => (
        <Patch key={y} r={[CONTAINER_X, y - 1, CONTAINER_W, CONTAINER_H + 2]} bg={AWS_BG} />
      ))}
      <div
        aria-hidden
        className="absolute overflow-hidden"
        style={{ left: pct(CONTAINER_X), top: pct(LANE[0]), width: pct(CONTAINER_W), height: pct(laneH) }}
      >
        {/* Every container starts in the bottom slot and is moved to its own slot by its delay (-2 s per slot). */}
        {slots.map((y, k) => (
          <div
            key={y}
            className="px-climb absolute left-0 w-full overflow-hidden"
            style={{
              top: `${((slots[2] - LANE[0]) / laneH) * 100}%`,
              height: `${(CONTAINER_H / laneH) * 100}%`,
              animationDelay: `${-(2 - k) * 2}s`,
            }}
          >
            <Piece src={AWS} r={[CONTAINER_X, y, CONTAINER_W, CONTAINER_H]} />
          </div>
        ))}
      </div>
      {leds.map((r, k) => (
        <Led key={k} r={r} off="#445b7b" delay={-((k * 0.37) % 1.4)} className="px-led" />
      ))}
      <Sparkles src={AWS} bg={AWS_BG} at={[[458, 77], [213, 310], [1037, 217], [405, 492], [870, 525], [812, 588], [430, 752]]} />
    </div>
  );
}
