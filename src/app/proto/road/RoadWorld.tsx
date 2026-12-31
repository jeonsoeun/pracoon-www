"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/Icon";
import { projects, type Project } from "@/content/projects";

/*
 * A road map built from CSS 3D transforms, no canvas.
 *
 * World plane: x grows to the right and slightly down on screen, y grows down-left,
 * z points up. The camera is `rotateX(55deg) rotateZ(30deg)`, so the bottom and right
 * edges of every slab face the viewer. Billboards undo the camera so they face the screen.
 *
 * The road runs once through the whole career, from 2018 to now:
 *
 *   A(40,230) ──────────────────────────────▶ B(930,230)     back row: Seoul, then Pangyo
 *                                                 │          down the airport
 *   D(40,700) ◀────────────────────────────── C(930,700)     front row: Abu Dhabi
 *
 * NEOPLY (Pangyo) and H LAB (Abu Dhabi) share one piece of land joined by the airport,
 * because it is one team that moved country.
 */

const CAMERA = "rotateX(55deg) rotateZ(30deg)";
const FACE_SCREEN = "rotateZ(-30deg) rotateX(-55deg)";

const WORLD_W = 1090;
const WORLD_H = 860;
const ORIGIN_X = 470; // screen position of world (0,0) inside the stage
const ORIGIN_Y = 110;
const STAGE_W = 1520;
const STAGE_H = 930;
const MIN_SCALE = 0.75;

const A = { x: 40, y: 230 };
const B = { x: 930, y: 230 };
const C = { x: 930, y: 580 };
const D = { x: 40, y: 580 };
const AB = B.x - A.x;
const BC = C.y - B.y;
const ROAD_LEN = AB + BC + (C.x - D.x);
const CORNERS = [AB, AB + BC];

/** Point on the road at distance s from the 2018 end. */
function pointAt(s: number) {
  if (s <= AB) return { x: A.x + s, y: A.y };
  if (s <= AB + BC) return { x: B.x, y: B.y + (s - AB) };
  return { x: C.x - (s - AB - BC), y: C.y };
}

type Zone = "seoul" | "pangyo" | "abudhabi";
/** Night map: dark land, each company's land lit in its own colour (the same colours as the scroll page glows). */
const zone: Record<
  Zone,
  {
    ground: string;
    side: string;
    front: string;
    pad: string;
    ink: string;
    glow: string;
  }
> = {
  seoul: {
    ground: "#1a2231",
    side: "#131a26",
    front: "#0e131c",
    pad: "#243149",
    ink: "#9cbcff",
    glow: "rgb(110 150 255 / 0.28)",
  },
  pangyo: {
    ground: "#16271f",
    side: "#101e17",
    front: "#0c1611",
    pad: "#21402f",
    ink: "#93e2b2",
    glow: "rgb(90 200 140 / 0.24)",
  },
  abudhabi: {
    ground: "#2a2418",
    side: "#201b12",
    front: "#19150e",
    pad: "#3e3523",
    ink: "#efd59c",
    glow: "rgb(235 200 130 / 0.22)",
  },
};
const airport = { ground: "#1b1c20", side: "#141518", front: "#101113" };
const road = { ground: "#30333a", side: "#24262b", front: "#1d1f23" };

/** Stops in the order the road passes them: oldest first. */
type Stop = {
  slug: string;
  zone: Zone;
  x: number;
  side: "back" | "front";
  note?: string;
};
const stopList: Stop[] = [
  { slug: "blockchain-casino", zone: "seoul", x: 130, side: "back" },
  { slug: "pmang-aws", zone: "seoul", x: 310, side: "back" },
  {
    slug: "neopin-defi",
    zone: "pangyo",
    x: 680,
    side: "back",
    note: "Pangyo → Abu Dhabi",
  },
  { slug: "stablez", zone: "abudhabi", x: 820, side: "front" },
  { slug: "dubai-real-estate", zone: "abudhabi", x: 650, side: "front" },
  { slug: "megasender", zone: "abudhabi", x: 480, side: "front" },
  { slug: "ai-chess", zone: "abudhabi", x: 310, side: "front" },
  { slug: "custody-otc", zone: "abudhabi", x: 140, side: "front" },
];

const PAD = 88;
type PlacedStop = Stop & {
  project: Project;
  cx: number;
  cy: number;
  s: number;
};
const stops: PlacedStop[] = stopList.map((st) => ({
  ...st,
  project: projects.find((p) => p.slug === st.slug)!,
  cx: st.x,
  cy: st.side === "back" ? 150 : 770,
  s: st.side === "back" ? st.x - A.x : AB + BC + (C.x - st.x),
}));
const START_S = ROAD_LEN - 20;

/** Where a stop sits across the stage, 0 (left) to 1 (right), before scaling. */
export function stopStageX(slug: string) {
  const st = stops.find((p) => p.slug === slug);
  if (!st) return 0.5;
  return (ORIGIN_X + st.cx * Math.cos(Math.PI / 6) - st.cy * Math.sin(Math.PI / 6)) / STAGE_W;
}

function Slab({
  x,
  y,
  w,
  h,
  c,
  depth = 30,
  z = 0,
  glow,
  children,
  style,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  c: { ground: string; side: string; front: string };
  depth?: number;
  z?: number;
  /** A soft light spilling out under the slab */
  glow?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className="absolute [transform-style:preserve-3d]"
      style={{
        left: x,
        top: y,
        width: w,
        height: h,
        background: c.ground,
        boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.07)",
        transform: `translateZ(${z}px)`,
        ...style,
      }}
    >
      {glow && (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-16 rounded-[120px] blur-3xl"
          style={{ background: glow, transform: "translateZ(-40px)" }}
        />
      )}
      <div
        className="absolute top-full left-0 w-full origin-top"
        style={{
          height: depth,
          background: c.front,
          transform: "rotateX(-90deg)",
        }}
      />
      <div
        className="absolute top-0 left-full h-full origin-left"
        style={{
          width: depth,
          background: c.side,
          transform: "rotateY(90deg)",
        }}
      />
      {children}
    </div>
  );
}

function Billboard({
  x,
  y,
  z = 0,
  children,
  className = "",
}: {
  x: number;
  y: number;
  z?: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className="pointer-events-none absolute top-0 left-0 h-0 w-0 [transform-style:preserve-3d]"
      style={{
        transform: `translate3d(${x}px, ${y}px, ${z}px) ${FACE_SCREEN}`,
      }}
    >
      <div className={`absolute bottom-0 left-0 -translate-x-1/2 ${className}`}>
        {children}
      </div>
    </div>
  );
}

const dashesX =
  "repeating-linear-gradient(90deg, rgb(255 230 170 / 0.7) 0 18px, transparent 18px 38px)";
const dashesY =
  "repeating-linear-gradient(180deg, rgb(255 230 170 / 0.7) 0 18px, transparent 18px 38px)";

function Road() {
  return (
    <>
      <Slab
        x={A.x - 20}
        y={A.y - 30}
        w={AB + 50}
        h={60}
        c={road}
        depth={10}
        z={1}
      >
        <span
          className="absolute inset-x-6 top-1/2 h-[3px] -translate-y-1/2"
          style={{ background: dashesX }}
        />
      </Slab>
      <Slab
        x={B.x - 30}
        y={B.y + 30}
        w={60}
        h={BC - 60}
        c={road}
        depth={10}
        z={1}
      >
        <span
          className="absolute inset-y-2 left-1/2 w-[3px] -translate-x-1/2"
          style={{ background: dashesY }}
        />
      </Slab>
      <Slab
        x={D.x - 20}
        y={D.y - 30}
        w={AB + 50}
        h={60}
        c={road}
        depth={10}
        z={1}
      >
        <span
          className="absolute inset-x-6 top-1/2 h-[3px] -translate-y-1/2"
          style={{ background: dashesX }}
        />
      </Slab>
    </>
  );
}

function StopCard({
  stop,
  active,
  onPick,
}: {
  stop: PlacedStop;
  active: boolean;
  onPick: () => void;
}) {
  const t = zone[stop.zone];
  const reduce = useReducedMotion();
  return (
    <>
      {/* the stop's pad beside the road */}
      <div
        aria-hidden
        onClick={onPick}
        className="absolute cursor-pointer rounded-md transition-shadow"
        style={{
          left: stop.cx - PAD / 2,
          top: stop.cy - PAD / 2,
          width: PAD,
          height: PAD,
          background: t.pad,
          transform: "translateZ(2px)",
          boxShadow: active
            ? `0 0 0 3px ${t.ink}, 0 0 28px ${t.ink}`
            : "inset 0 0 0 1px rgb(255 255 255 / 0.1)",
        }}
      />
      {/* the sign on its post: title and when, in the zone's own colour */}
      <Billboard x={stop.cx} y={stop.cy} className="grid justify-items-center">
        <motion.button
          type="button"
          onClick={onPick}
          aria-label={`${stop.project.title}, ${stop.project.companyLabel}, ${stop.project.period}`}
          aria-pressed={active}
          className="pointer-events-auto grid w-[156px] gap-1 rounded-lg border-t-[3px] bg-[#15171c] px-3 pt-2 pb-2.5 text-left shadow-[0_10px_24px_-8px_rgb(0_0_0/0.7)] ring-1 transition-[box-shadow,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{
            borderColor: t.ink,
            ["--tw-ring-color" as string]: active ? t.ink : "rgb(255 255 255 / 0.1)",
            background: active ? "#1d2027" : undefined,
          }}
          animate={{ y: active && !reduce ? -8 : 0 }}
          whileHover={reduce ? undefined : { y: -5 }}
          transition={{ type: "spring", stiffness: 320, damping: 22 }}
        >
          <span
            className="text-[13px] leading-tight font-medium tabular-nums"
            style={{ color: t.ink }}
          >
            {stop.project.period}
          </span>
          <span className="line-clamp-3 text-base leading-snug font-medium text-balance text-inv-ink">
            {stop.project.title}
          </span>
        </motion.button>
        <span aria-hidden className="h-4 w-0.5 rounded-b bg-white/35" />
      </Billboard>
    </>
  );
}

function Plane() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 h-0 w-0 [transform-style:preserve-3d]"
      initial={{ x: 1015, y: reduce ? 780 : 90, z: 0 }}
      whileInView={reduce ? undefined : { y: [90, 430, 780], z: [0, 120, 0] }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 3.6, ease: "easeInOut" }}
    >
      <div
        className="absolute top-0 left-0 h-0 w-0 [transform-style:preserve-3d]"
        style={{ transform: FACE_SCREEN }}
      >
        <svg
          className="absolute -top-6 -left-8"
          width="64"
          height="48"
          viewBox="-32 -24 64 48"
        >
          <path
            d="M22 0 L4 -4 L-6 -20 L-12 -20 L-6 -4 L-16 -3 L-21 -10 L-25 -10 L-22 0 L-25 10 L-21 10 L-16 3 L-6 4 L-12 20 L-6 20 L4 4 Z"
            fill="#f8f8f8"
            transform="rotate(135) scale(1.2)"
          />
        </svg>
      </div>
    </motion.div>
  );
}

function Avatar({
  path,
  onArrive,
}: {
  path: { x: number; y: number }[];
  onArrive: () => void;
}) {
  const reduce = useReducedMotion();
  const steps = path.length - 1;
  const lengths = path
    .slice(1)
    .map((p, i) => Math.abs(p.x - path[i].x) + Math.abs(p.y - path[i].y));
  const total = lengths.reduce((sum, d) => sum + d, 0);
  const times = lengths.reduce<number[]>(
    (t, d) => [...t, t[t.length - 1] + d / (total || 1)],
    [0],
  );
  const duration = reduce || total === 0 ? 0 : Math.min(1.2, 0.25 + total / 900);

  return (
    <motion.div
      className="pointer-events-none absolute top-0 left-0 h-0 w-0 [transform-style:preserve-3d]"
      initial={{ x: path[0].x, y: path[0].y, z: 12 }}
      animate={{ x: path.map((p) => p.x), y: path.map((p) => p.y) }}
      transition={{ duration, times, ease: "linear" }}
      onAnimationComplete={() => steps > 0 && onArrive()}
    >
      <div className="absolute -top-3 -left-5 h-6 w-10 rounded-full bg-black/60 blur-[2px]" />
      <div
        className="absolute top-0 left-0 h-0 w-0 [transform-style:preserve-3d]"
        style={{ transform: FACE_SCREEN }}
      >
        <motion.div
          className="absolute bottom-0 left-0 grid -translate-x-1/2 justify-items-center"
          animate={reduce ? undefined : { y: [0, -5, 0] }}
          transition={{
            duration: duration > 0 ? 0.32 : 1.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <svg width="34" height="52" viewBox="0 0 34 52" aria-hidden>
            {/* legs */}
            <rect x="11" y="38" width="5" height="13" rx="2" fill="#3d4f7a" />
            <rect x="18" y="38" width="5" height="13" rx="2" fill="#3d4f7a" />
            {/* top */}
            <path d="M7 40 Q7 24 17 24 Q27 24 27 40 Z" fill="#e96b6b" />
            {/* head and chin-length bob */}
            <path d="M5 16 Q5 2 17 2 Q29 2 29 16 L29 24 Q24 23 23 19 L11 19 Q10 23 5 24 Z" fill="#3a281e" />
            <ellipse cx="17" cy="14" rx="8" ry="8.5" fill="#f1c7a0" />
            <path d="M8.5 11 Q11 4 17 4.5 Q24 4 26 11 Q20 8 8.5 11 Z" fill="#3a281e" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
}

/** Walk along the road from one distance to another, turning at the corners. */
function walk(from: number, to: number) {
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const between = CORNERS.filter((c) => c > lo && c < hi);
  const ordered = from < to ? between : [...between].reverse();
  return [from, ...ordered, to].map(pointAt);
}

export function RoadWorld({
  selected,
  onSelect,
}: {
  selected: Project | null;
  onSelect: (p: Project | null) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(STAGE_W);
  const [s, setS] = useState(START_S);
  const [path, setPath] = useState([pointAt(START_S)]);
  const [walkingTo, setWalkingTo] = useState<PlacedStop | null>(null);
  const [atEnd, setAtEnd] = useState(false);

  // Phones keep a tappable scale and pan sideways instead of shrinking the map.
  const scale = Math.max(MIN_SCALE, Math.min(1, boxW / STAGE_W));
  useLayoutEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setBoxW(e.contentRect.width));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const pick = (stop: PlacedStop) => {
    onSelect(stop.project);
    setWalkingTo(stop);
    setPath(walk(s, stop.s));
    setS(stop.s);
  };
  const activeSlug = walkingTo?.slug ?? selected?.slug;

  // On a phone the map is wider than the screen: a fade and a "Swipe" chip at the right edge show there is more
  // road, until the map has been scrolled to its end.
  const overflows = STAGE_W * scale > boxW + 1;
  return (
    <div className="relative">
      <div
        ref={box}
        onScroll={(e) => {
          const el = e.currentTarget;
          setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
        }}
        className="relative w-full overflow-x-auto overflow-y-hidden overscroll-x-contain"
        style={{
          height: (scale < 1 ? STAGE_H - 70 : STAGE_H) * scale,
          maskImage: overflows && !atEnd ? "linear-gradient(to left, transparent, black 72px)" : undefined,
        }}
      >
        <div
          className="relative h-full"
          style={{ width: Math.max(boxW, STAGE_W * scale) }}
        >
          <div
            className="absolute top-0 left-1/2"
            style={{
              width: STAGE_W,
              height: STAGE_H,
              marginLeft: -STAGE_W / 2,
              transform: `scale(${scale})`,
              transformOrigin: "top center",
            }}
          >
            <div
              className="absolute [transform-style:preserve-3d]"
              style={{
                width: WORLD_W,
                height: WORLD_H,
                left: ORIGIN_X,
                top: ORIGIN_Y,
                transform: CAMERA,
                transformOrigin: "0 0",
              }}
            >
              {/* land: Seoul island, and one piece of land for NEOPLY and H LAB joined by the airport */}
              <Slab
                x={0}
                y={0}
                w={420}
                h={340}
                c={zone.seoul}
                glow={zone.seoul.glow}
              />
              <Slab
                x={500}
                y={0}
                w={360}
                h={340}
                c={zone.pangyo}
                glow={zone.pangyo.glow}
              />
              <Slab
                x={0}
                y={520}
                w={860}
                h={340}
                c={zone.abudhabi}
                glow={zone.abudhabi.glow}
              />
              <Slab x={860} y={0} w={230} h={860} c={airport}>
                {/* runway: solid white edges and threshold stripes at both ends */}
                <span className="absolute top-8 bottom-8 left-[122px] w-[84px] rounded-sm border-x-2 border-white/55 bg-[#26282d]">
                  {["top-2", "bottom-2"].map((pos) => (
                    <span
                      key={pos}
                      className={`absolute inset-x-2 ${pos} h-9`}
                      style={{
                        background:
                          "repeating-linear-gradient(90deg, rgb(255 255 255 / 0.6) 0 5px, transparent 5px 10px)",
                      }}
                    />
                  ))}
</span>
              </Slab>

              <Road />
              {[
                { x: 470, y: A.y + 34, year: "2021" },
                { x: B.x + 36, y: B.y + 40, year: "Nov 2022" },
              ].map((m) => (
                <span
                  key={m.year}
                  aria-hidden
                  className="absolute text-[15px] font-semibold tracking-[0.1em] whitespace-nowrap text-white/55 tabular-nums"
                  style={{ left: m.x, top: m.y, transform: "translateZ(2px)" }}
                >
                  {m.year}
                </span>
              ))}

              {stops.map((st) => (
                <StopCard
                  key={st.slug}
                  stop={st}
                  active={activeSlug === st.slug}
                  onPick={() => pick(st)}
                />
              ))}

              <Plane />

              {/* every company's name floats beside its land, so no sign ever covers it */}
              {[
                { x: -130, y: 70, name: "NEOWIZ", sub: "PANGYO · 2018 – 2021", ink: zone.seoul.ink },
                { x: 560, y: -60, name: "NEOPLY", sub: "PANGYO · 2021 – 2022", ink: zone.pangyo.ink },
                { x: 250, y: 960, name: "H LAB", sub: "ABU DHABI · 2022 – NOW", ink: zone.abudhabi.ink },
              ].map((c) => (
                <Billboard key={c.name} x={c.x} y={c.y} className="whitespace-nowrap">
                  <span
                    className="grid justify-items-start gap-1 leading-none"
                    style={{ color: c.ink }}
                  >
                    <span className="text-[34px] font-semibold tracking-[0.08em]">
                      {c.name}
                    </span>
                    <span className="text-[15px] font-medium tracking-[0.14em] opacity-75">
                      {c.sub}
                    </span>
                  </span>
                </Billboard>
              ))}

              {/* the move between the two pieces of land */}
              <Billboard x={1000} y={400} z={60} className="whitespace-nowrap">
                <span className="grid justify-items-center rounded-lg bg-[#15171c] px-4 py-2 text-inv-ink shadow-lg ring-1 shadow-black/60 ring-white/10">
                  <span className="flex items-center gap-2 text-lg leading-tight font-medium">
                    <span style={{ color: zone.pangyo.ink }}>NEOPLY</span>
                    <Icon name="arrowRight" className="size-4" />
                    <span style={{ color: zone.abudhabi.ink }}>H LAB</span>
                  </span>
                  <span className="text-sm leading-tight opacity-80">
                    Same team · moved to Abu Dhabi, Nov 2022
                  </span>
                </span>
              </Billboard>

              {/* road start */}
              <Billboard
                x={A.x - 20}
                y={A.y - 20}
                className="whitespace-nowrap"
              >
                <span
                  className="block rounded-full px-3 py-1 text-sm font-medium text-ink shadow-sm"
                  style={{ background: zone.seoul.ink }}
                >
                  2018
                </span>
              </Billboard>

              {/* road end */}
              <Billboard
                x={D.x - 40}
                y={D.y + 10}
                className="whitespace-nowrap"
              >
                <span
                  className="block rounded-full px-3 py-1 text-sm font-medium text-ink shadow-sm"
                  style={{ background: zone.abudhabi.ink }}
                >
                  Now
                </span>
              </Billboard>

              <Avatar
                key={path.map((p) => `${p.x},${p.y}`).join("|")}
                path={path}
                onArrive={() => setWalkingTo(null)}
              />
            </div>
          </div>
        </div>
      </div>
      {overflows && !atEnd && (
        <div
          aria-hidden
          className="pointer-events-none absolute right-2 bottom-[14%]"
        >
          <span className="block rounded-full bg-white/10 px-3 py-1.5 text-sm whitespace-nowrap text-inv-ink ring-1 ring-white/15 backdrop-blur">
            <span className="inline-flex items-center gap-1.5">
              Swipe <Icon name="arrowRight" className="size-4" />
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
