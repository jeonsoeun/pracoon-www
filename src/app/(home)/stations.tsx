"use client";

/**
 * Project screens on the journey page, drawn as stations on one subway line.
 * Everything here uses the travel scene's look: Space Grotesk headings and JetBrains Mono labels, square
 * frames with a hard offset shadow, the scene's dusk navy as ink, and no rounded corners.
 * Every project uses one layout (`StationLayout`): text on the left, the picture on the right, website screenshots
 * in a pixel browser window. `SubwayLine` draws the line that links the stations.
 */

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ProjectImage } from "@/components/ProjectImage";
import type { Company, Project } from "@/content/projects";
import { Details } from "./Details";
import { AwsScene, CasinoScene } from "./PixelScenes";

/** Line colour of each company, a deep shade that sits with its own landscape instead of fighting it: Neowiz wine
 *  (a quieter red for the forest), NEOPLY deep sea blue (the coast), H LAB desert amber (the dunes). */
export const lineColor: Record<Company, string> = {
  Neowiz: "#9b3d4a",
  NEOPLY: "#2d6f99",
  "H LAB": "#b06a24",
};
/** A darker fill of each line colour, for labels with white text on them (at least 4.5:1). */
export const badgeColor: Record<Company, string> = {
  Neowiz: "#7c2d3a",
  NEOPLY: "#225a80",
  "H LAB": "#8a5016",
};

/** Pixel icons on the scene's 2-px grid, drawn as squares so they match the sprites. */
export function PixelIcon({ name, className = "size-4" }: { name: "arrow" | "tick" | "close"; className?: string }) {
  const cells =
    name === "arrow"
      ? [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [4, 2], [4, 4], [3, 1], [3, 5], [6, 3]]
      : name === "close"
        ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [6, 0], [5, 1], [4, 2], [2, 4], [1, 5], [0, 6]]
        : [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1], [1, 3], [2, 4], [3, 3], [4, 2], [5, 1]];
  return (
    <svg aria-hidden viewBox="0 0 7 7" className={className} shapeRendering="crispEdges" fill="currentColor">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
      ))}
    </svg>
  );
}

/** The scene's dusk navy, used as ink for text, borders and hard shadows. */
export const INK = "#22203a";
/** Square frame with a hard shadow, the page's one card style. */
export const frame = "border-4 border-[#22203a] shadow-[6px_6px_0_0_#22203a]";

type Props = { p: Project; n: number; screen: string; screenBottom: CSSProperties };

/* ---------- shared pieces ---------- */

/** The station marker the line runs through: a square, filled in the line colour once the line reaches it.
 *  Desktop alternates sides; phones keep every marker on the left. */
function Dot({ n, c }: { n: number; c: string }) {
  const right = n % 2 === 0;
  return (
    <span
      aria-hidden
      data-station
      style={{ "--c": c } as CSSProperties}
      className={`absolute top-28 z-10 size-6 border-[5px] border-(--c) transition-colors duration-300 data-[on=1]:bg-(--c) bg-[#fffaf0] left-1.5 sm:left-5 sm:size-8 sm:border-[6px] ${right ? "lg:left-auto lg:right-8" : "lg:left-8"}`}
    />
  );
}

/** The meta line: the period on a block of the company colour first, because a recruiter reads the year first, then
 *  the company and, last, the station number. */
function Meta({ p, num, badge }: { p: Project; num: string; badge: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-sm sm:text-base text-[#22203a]/75`}>
      <span className="inline-flex items-center border-2 border-[#22203a] px-2.5 py-0.5 text-white tabular-nums" style={{ background: badge }}>
        {p.period}
      </span>
      <span>{p.companyLabel}</span>
      <span aria-hidden>·</span>
      <span>Station {num}</span>
    </p>
  );
}

function Title({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h3 className={`font-display leading-[1.02] tracking-[-0.01em] ${className}`}>{children}</h3>;
}

/** Work items with a square pixel bullet in the line colour. */
function Did({ p, c }: { p: Project; c: string }) {
  return (
    <ul className="grid gap-2.5 text-base leading-relaxed sm:text-lg">
      {p.did.map((d) => (
        <li key={d} className="grid grid-cols-[1.5rem_1fr]">
          <span aria-hidden className="mt-[0.6em] size-2.5" style={{ background: c }} />
          {d}
        </li>
      ))}
    </ul>
  );
}

/** Skills as square tags. */
function Skills({ p }: { p: Project }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {p.skills.slice(0, 5).map((s) => (
        <li
          key={s}
          className="border-2 border-[#22203a] bg-[#fffaf0] px-2.5 py-1 font-label text-sm text-[#22203a]"
        >
          {s}
        </li>
      ))}
    </ul>
  );
}

/** Pixel size of every project picture, used for the full-size view and for pictures shown at their own shape. */
const dims: Record<string, [number, number]> = {
  "/projects/custody-otc.png": [1440, 1198],
  "/projects/custody-otc-dashboard.png": [1440, 881],
  "/projects/ai-chess-stake.png": [2502, 2508],
  "/projects/ai-chess-board.png": [1776, 1188],
  "/projects/dubai-real-estate-detail.png": [1950, 1513],
  "/projects/megasender.png": [1185, 988],
  "/projects/ai-chess-home.png": [1886, 1238],
  "/projects/dubai-real-estate.png": [1804, 1307],
  "/projects/stablez.png": [1334, 988],
  "/projects/neopin-full-swap.avif": [1536, 906],
  "/projects/neopin-staking.jpg": [1536, 935],
  "/projects/neopin-pool.jpg": [1536, 1043],
  "/projects/blockchain-casino-pixel.jpg": [1254, 1254],
  "/projects/pmang-aws-pixel.jpg": [1254, 1254],
};
/** Every website screenshot window has this one shape, so the windows do not change size from station to station. A
 *  screenshot of another shape is cut to fit (anchored at its top), never letterboxed. */
const SHOT_RATIO = "3 / 2";
/** A window is as wide as its column but never taller than 60% of the screen (60dvh × 3/2 = 90dvh wide). */
const windowWidth = "w-full max-w-[90dvh]";

/** The picture itself inside a box that carries the frame, so the frame hugs what shows. */
function Pic({ src, alt, w, h, sizes, className, boxClass, cover }: { src: string; alt: string; w: number; h: number; sizes: string; className: string; boxClass: string; cover?: boolean }) {
  if (cover)
    return (
      <span className={`relative block w-full overflow-hidden ${boxClass}`}>
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
      </span>
    );
  return (
    <span className={`block w-fit max-w-full overflow-hidden ${boxClass}`}>
      <Image
        src={src}
        alt={alt}
        width={w}
        height={h}
        sizes={sizes}
        className={`block h-auto w-auto max-w-full ${className}`}
      />
    </span>
  );
}

/** A project picture at its own shape: as wide as its column, but never taller than `maxH`, so it fits on one
 *  screen beside its text. The frame classes go on the picture itself, so the frame hugs it. Clicking it opens the
 *  picture at full size in a dialog, so a small dashboard can still be read; Esc or the close button shuts it. */
function Shot({ p, src = p.image, alt = p.title, className = "", sizes = "50vw", maxH = "max-h-[60dvh]", cover }: { p: Project; src?: string; alt?: string; className?: string; sizes?: string; maxH?: string; cover?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  if (!src) return <ProjectImage alt={p.title} code={p.code} className={`aspect-[4/3] w-full ${className}`} />;
  const [w, h] = dims[src] ?? [1600, 1000];
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={`View full size: ${alt}`}
        className={`group/shot relative block max-w-full cursor-zoom-in justify-self-center ${cover ? "w-full" : "w-fit"}`}
      >
        <Pic src={src} alt={alt} w={w} h={h} sizes={sizes} className={maxH} boxClass={className} cover={cover} />
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-2 border-2 border-[#22203a] bg-[#fffaf0] px-2.5 py-1 font-label text-sm text-[#22203a] opacity-0 transition-opacity group-hover/shot:opacity-100 group-focus-visible/shot:opacity-100">
          View full size
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={alt}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-[#22203a]/85"
      >
        <div className="grid max-h-[94dvh] w-[min(94vw,1600px)] gap-3">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="min-h-11 w-fit justify-self-end border-4 border-[#fffaf0] bg-[#fffaf0] px-4 font-label text-base text-[#22203a]"
          >
            Close
          </button>
          <span className="justify-self-center">
            <Pic src={src} alt={alt} w={w} h={h} sizes="94vw" className="max-h-[84dvh]" boxClass="border-4 border-[#fffaf0]" />
          </span>
        </div>
      </dialog>
    </>
  );
}

/** The article every design sits in, with the station marker. Side padding leaves room for the line. */
function Station({ p, n, c, screen, screenBottom, children }: Props & { c: string; children: ReactNode }) {
  return (
    <article id={`project-${p.slug}`} data-station-screen className={screen} style={screenBottom}>
      <Dot n={n} c={c} />
      <div className="mx-auto w-full max-w-[1600px]">{children}</div>
    </article>
  );
}

/* ---------- the station layout ---------- */

/** Animated pixel scenes that replace a project's still picture on this page. */
const scenes: Record<string, typeof CasinoScene> = { "blockchain-casino": CasinoScene, "pmang-aws": AwsScene };

/** Projects whose screenshots take turns in one window (a cross-fade) instead of a stack of windows. */
const fadeWindows = new Set(["custody-otc"]);

/** Pictures that are not screenshots of a website (generated stand-ins): shown in a plain frame, not a window. */
const notScreens = new Set(["/projects/blockchain-casino-pixel.jpg", "/projects/pmang-aws-pixel.jpg"]);

/** Screen names shown in a window's title bar, where the file name's last word would not read well. */
const screenLabels: Record<string, string> = {
  "/projects/custody-otc.png": "OTC orders",
  "/projects/custody-otc-dashboard.png": "Dashboard",
  "/projects/ai-chess-home.png": "Home",
  "/projects/ai-chess-stake.png": "Stakes",
  "/projects/ai-chess-board.png": "Game",
  "/projects/dubai-real-estate.png": "Map",
  "/projects/dubai-real-estate-detail.png": "Listing",
};

/** A screenshot's screen name: its label above, else the last word of its file name, capitalised
 *  ("neopin-full-swap.avif" is "Swap"). */
const screenName = (src: string) => {
  if (screenLabels[src]) return screenLabels[src];
  const word = src.split("/").pop()!.replace(/\.\w+$/, "").split("-").pop()!;
  return word[0].toUpperCase() + word.slice(1);
};

/** The bar of a pixel browser window: three squares in the company colours, then the product name. */
function WindowBar({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-9 items-center gap-2 px-3 py-1">
      <span className="size-3.5" style={{ background: lineColor.Neowiz }} />
      <span className="size-3.5" style={{ background: lineColor["H LAB"] }} />
      <span className="size-3.5" style={{ background: lineColor.NEOPLY }} />
      <span className="ml-2 min-w-0 flex-1 truncate font-label text-sm text-[#22203a]/75">{title}</span>
      {children}
    </div>
  );
}

/** A website screenshot in a pixel browser window. */
function Window({ p }: { p: Project }) {
  return (
    <div className={`${windowWidth} justify-self-center bg-[#fffaf0] ${frame}`} style={{ ["--shot-ratio" as string]: SHOT_RATIO }}>
      <WindowBar title={p.title} />
      <Shot p={p} sizes="(min-width:1024px) 50vw, 100vw" cover className="aspect-(--shot-ratio)" />
    </div>
  );
}

/** How long each screen of a cross-fading window stays up, and how long the fade to the next one takes. */
const FADE_HOLD_MS = 3800;
const FADE_S = 0.9;

/** Several screenshots of one project in a single window: every few seconds the screen fades into the next one.
 *  Pointing at the window or focusing inside it pauses the cycle; the numbered buttons in the bar pick a screen.
 *  Under reduced motion the screens change only through those buttons, without a fade. */
function FadeWindow({ p, shots }: { p: Project; shots: string[] }) {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || paused) return;
    const t = setTimeout(() => setAt((k) => (k + 1) % shots.length), FADE_HOLD_MS);
    return () => clearTimeout(t);
  }, [reduce, paused, at, shots.length]);

  return (
    <div
      className={`${windowWidth} justify-self-center bg-[#fffaf0] ${frame}`}
      style={{ ["--shot-ratio" as string]: SHOT_RATIO }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <WindowBar title={`${p.title} · ${screenName(shots[at])}`}>
        <span className="flex shrink-0 gap-1.5">
          {shots.map((src, k) => (
            <button
              key={src}
              type="button"
              onClick={() => setAt(k)}
              aria-label={`Show the ${screenName(src)} screen`}
              aria-pressed={k === at}
              className="grid size-8 place-items-center border-2 border-[#22203a] font-label text-sm text-[#22203a] transition-colors hover:bg-[#22203a]/10 aria-pressed:bg-[#22203a] aria-pressed:text-[#fffaf0]"
            >
              {k + 1}
            </button>
          ))}
        </span>
      </WindowBar>
      <div className="grid">
        {shots.map((src, k) => (
          <motion.div
            key={src}
            inert={k !== at}
            aria-hidden={k !== at}
            className="col-start-1 row-start-1"
            initial={false}
            animate={{ opacity: k === at ? 1 : 0 }}
            transition={{ duration: reduce ? 0 : FADE_S, ease: "easeInOut" }}
          >
            <Shot
              p={p}
              src={src}
              alt={`${p.title}: ${screenName(src)} screen`}
              sizes="(min-width:1024px) 50vw, 100vw"
              cover
              className="aspect-(--shot-ratio)"
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/** A screen recording in the same pixel browser window. It plays muted on a loop; the bar's button pauses it, and
 *  under reduced motion it starts paused on its poster frame. */
function VideoWindow({ p, video }: { p: Project; video: NonNullable<Project["video"]> }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    v.play().catch(() => {});
  }, [reduce]);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  return (
    <div className={`${windowWidth} justify-self-center bg-[#fffaf0] ${frame}`}>
      <WindowBar title={p.title}>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause the screen recording" : "Play the screen recording"}
          className="ml-auto inline-flex min-h-9 items-center px-2 font-label text-sm text-[#22203a]/75 hover:text-[#22203a]"
        >
          {playing ? "Pause" : "Play"}
        </button>
      </WindowBar>
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        width={video.w}
        height={video.h}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={`${p.title}: screen recording`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        style={{ aspectRatio: SHOT_RATIO }}
        className="block h-auto w-full object-cover object-top"
      />
    </div>
  );
}

/** How long the front window stays open before it closes, and how long closing takes. */
const STACK_HOLD_MS = 3200;
const STACK_CLOSE_S = 0.45;
/** How far each window behind the front one peeks out, up and to the right. */
const STACK_STEP_PX = 22;

/** Several screenshots of one project as browser windows opened on top of each other. Every few seconds the front
 *  window closes (it shrinks and fades) and reopens at the back, so the next screen comes to the front. All windows
 *  share one fixed frame size. Pointing at the stack or focusing inside it pauses the cycle; its close button closes
 *  the front window at once. Under reduced motion the windows stay still. */
function WindowStack({ p, shots }: { p: Project; shots: string[] }) {
  const [order, setOrder] = useState(() => shots.map((_, k) => k));
  const [closing, setClosing] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const behind = shots.length - 1;

  useEffect(() => {
    if (reduce || paused || closing) return;
    const t = setTimeout(() => setClosing(true), STACK_HOLD_MS);
    return () => clearTimeout(t);
  }, [reduce, paused, closing, order]);

  const closed = () => {
    setOrder((o) => [...o.slice(1), o[0]]);
    setClosing(false);
  };

  return (
    <div
      className={`grid grid-cols-[minmax(0,1fr)] ${windowWidth} justify-self-center`}
      style={{ paddingTop: behind * STACK_STEP_PX, paddingRight: behind * STACK_STEP_PX }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {order.map((k, depth) => {
        const front = depth === 0;
        const leaving = front && closing;
        return (
          <motion.div
            key={shots[k]}
            inert={!front}
            aria-hidden={!front}
            className={`col-start-1 row-start-1 bg-[#fffaf0] ${frame}`}
            style={{ zIndex: shots.length - depth, ["--shot-ratio" as string]: SHOT_RATIO }}
            initial={false}
            animate={
              leaving
                ? { x: 0, y: 14, scale: 0.9, opacity: 0 }
                : { x: depth * STACK_STEP_PX, y: -depth * STACK_STEP_PX, scale: 1, opacity: 1 }
            }
            transition={{ duration: leaving ? STACK_CLOSE_S : 0.5, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => leaving && closed()}
          >
            <WindowBar title={`${p.title} · ${screenName(shots[k])}`}>
              <button
                type="button"
                onClick={() => setClosing(true)}
                aria-label={`Close the ${screenName(shots[k])} window and show the next screen`}
                className="ml-auto grid size-8 place-items-center border-2 border-[#22203a] font-label text-sm text-[#22203a] transition-colors hover:bg-[#22203a] hover:text-[#fffaf0]"
              >
                <PixelIcon name="close" />
              </button>
            </WindowBar>
            <Shot
              p={p}
              src={shots[k]}
              alt={`${p.title}: ${screenName(shots[k])} screen`}
              sizes="(min-width:1024px) 50vw, 100vw"
              cover
              className="aspect-(--shot-ratio)"
            />
          </motion.div>
        );
      })}
    </div>
  );
}

/** Every station: the text on the left and the picture on the right, sharing the width equally. Website screenshots
 *  sit in a pixel browser window; other pictures get a plain frame. Every station sits on its company's sky colour;
 *  the current job adds a blinking "Working on it now". */
function StationLayout({ p, c, num, badge, ...rest }: Props & { c: string; num: string; badge: string }) {
  const current = p.end === null;
  const screenshot = !!p.image && !notScreens.has(p.image);
  const Scene = scenes[p.slug];
  return (
    <Station p={p} c={c} {...rest}>
      <div className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="grid gap-5">
          <Meta p={p} num={num} badge={badge} />
          {current && (
            <span className="inline-flex w-fit items-center gap-2.5 font-label text-sm text-[#22203a]/80">
              <span className="size-3 animate-[blink_1.2s_linear_infinite] motion-reduce:animate-none" style={{ background: c }} />
              Working on it now
            </span>
          )}
          <Title className="text-[1.75rem] sm:text-6xl">{p.title}</Title>
          <p className="text-base leading-relaxed text-[#22203a]/80 sm:text-xl">{p.summary}</p>
          <Did p={p} c={c} />
          <Skills p={p} />
          <Details p={p} c={c} badge={badge} />
        </div>
        {Scene ? (
          <Scene alt={p.detail.screens[0]?.alt ?? p.title} className={`w-full max-w-[60dvh] justify-self-center ${frame}`} />
        ) : screenshot && p.images && p.images.length > 1 ? (
          fadeWindows.has(p.slug) ? (
            <FadeWindow p={p} shots={p.images} />
          ) : (
            // Phones get one full-width fading window: stacked windows would give most of a narrow screen to the
            // windows peeking out behind the front one.
            <>
              <div className="grid grid-cols-[minmax(0,1fr)] sm:hidden">
                <FadeWindow p={p} shots={p.images} />
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)] max-sm:hidden">
                <WindowStack p={p} shots={p.images} />
              </div>
            </>
          )
        ) : p.video ? (
          <VideoWindow p={p} video={p.video} />
        ) : screenshot ? (
          <Window p={p} />
        ) : (
          <Shot p={p} className={frame} sizes="(min-width:1024px) 50vw, 100vw" />
        )}
      </div>
    </Station>
  );
}

/** Fixed pixel stars for the dusk screens, the same small squares as the camp sky. */
export function Stars() {
  const stars = [
    [6, 12], [14, 6], [22, 9], [31, 4], [40, 11], [48, 5], [57, 9], [63, 3], [71, 12], [79, 6], [86, 10], [93, 12], [3, 40], [96, 46], [4, 70],
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {stars.map(([x, y], i) => (
        <span
          key={i}
          className={`absolute bg-[#fffaf0] motion-reduce:animate-none ${i % 3 === 0 ? "size-1.5 opacity-90" : "size-1 opacity-60"} ${i % 2 === 0 ? "animate-[twinkle_3.2s_ease-in-out_infinite]" : ""}`}
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.53) % 3}s` }}
        />
      ))}
    </div>
  );
}

export function StationScreen(props: Props) {
  return <StationLayout {...props} c={lineColor[props.p.company]} badge={badgeColor[props.p.company]} num={String(props.n).padStart(2, "0")} />;
}

/* ---------- the line ---------- */

type Seg = { d: string; c: string; y1: number; y2: number; turn: number; dx: number };

/**
 * The subway line behind every station. Between two stations it runs down from the first marker, turns a square corner at the top
 * of the next station's screen, crosses to the other side and runs down into the next dot. The line is in colour
 * below the reader and grey above: the part already read turns grey. While the page scrolls itself up from the
 * bottom on a first visit, the colour fills in upward. Each dot is filled while it is in the coloured part.
 * Geometry is measured on load and resize; scrolling only changes stroke offsets, never React state.
 */
export function SubwayLine({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const [geo, setGeo] = useState<{ w: number; h: number; segs: Seg[] }>({ w: 0, h: 0, segs: [] });
  const paths = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const measure = () => {
      const hb = host.getBoundingClientRect();
      const dots = Array.from(host.querySelectorAll<HTMLElement>("[data-station]"));
      const pts = dots.map((d) => {
        const b = d.getBoundingClientRect();
        const art = d.closest("[data-station-screen]")!.getBoundingClientRect();
        const sec = d.closest("section")?.getBoundingClientRect();
        return {
          x: b.left + b.width / 2 - hb.left,
          y: b.top + b.height / 2 - hb.top,
          top: art.top - hb.top,
          section: (sec?.top ?? art.top) - hb.top,
          c: d.style.getPropertyValue("--c"),
        };
      });
      const segs: Seg[] = [];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const t = b.top;
        const dx = b.x - a.x;
        // Each part of the line takes the colour of the company whose section it runs through. When the next station
        // belongs to another company, the line changes colour where that company's section (its header) starts.
        let y1 = a.y;
        if (a.c !== b.c && b.section > a.y && b.section < t) {
          segs.push({ d: `M${a.x} ${a.y}V${b.section}`, c: a.c, y1: a.y, y2: b.section, turn: b.section, dx: 0 });
          y1 = b.section;
        }
        const d = Math.abs(dx) < 2 ? `M${a.x} ${y1}V${b.y}` : `M${a.x} ${y1}V${t}H${b.x}V${b.y}`;
        segs.push({ d, c: b.c, y1, y2: b.y, turn: Math.abs(dx) < 2 ? b.y : t, dx: Math.abs(dx) });
      }
      setGeo({ w: hb.width, h: hb.height, segs });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [hostRef]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const reach = window.scrollY + window.innerHeight * 0.55 - (host.getBoundingClientRect().top + window.scrollY);
      geo.segs.forEach((s, i) => {
        const el = paths.current[i];
        if (!el) return;
        const total = el.getTotalLength();
        // Length along the path up to the reader's position: down, across at the turn, then down again.
        const approx = s.turn - s.y1 + s.dx + (s.y2 - s.turn);
        const along = reach <= s.turn ? reach - s.y1 : s.turn - s.y1 + s.dx + (reach - s.turn);
        const f = Math.min(1, Math.max(0, along / approx));
        el.style.strokeDasharray = `${total}`;
        el.style.strokeDashoffset = `${total * (1 - f)}`;
      });
      const hostTop = host.getBoundingClientRect().top + window.scrollY;
      host.querySelectorAll<HTMLElement>("[data-station]").forEach((d) => {
        const y = d.getBoundingClientRect().top + window.scrollY - hostTop;
        d.dataset.on = y > reach ? "1" : "0";
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [geo, hostRef]);

  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 z-[5]" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`} fill="none">
      {geo.segs.map((s, i) => (
        <path key={`c${i}`} d={s.d} stroke={s.c} strokeWidth={10} strokeLinecap="square" strokeLinejoin="miter" shapeRendering="crispEdges" />
      ))}
      {/* Grey drawn over the colour, from the top of each segment down to the reader. */}
      {geo.segs.map((s, i) => (
        <path
          key={`g${i}`}
          ref={(el) => {
            paths.current[i] = el;
          }}
          d={s.d}
          stroke="#cfc6b4"
          strokeWidth={10}
          strokeLinecap="square"
          strokeLinejoin="miter"
          shapeRendering="crispEdges"
        />
      ))}
    </svg>
  );
}
