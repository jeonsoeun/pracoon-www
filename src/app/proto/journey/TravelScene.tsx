"use client";

import { useEffect, useRef } from "react";
import { journeyConfig as cfg } from "./config";
import { drawSprite, loadSprites } from "./sprites";

/*
 * The travel scene fixed to the bottom of the screen.
 *
 * One number drives everything: the trip position T, read from the real scroll position.
 *   T = 0 … 1   first section (Neowiz): walking through grassland
 *   T = 1 … 2   second section (NEOPLY → NEOPIN): hiking into the forest
 *   T = 2 … 3   third section (H LAB): riding a scooter on a mountain road
 *   T = 3       fourth section (about me): camp, nothing travels any more
 * Inside a section, T grows with how far that section has been scrolled through (its real top and height), so
 * buttons, manual scrolling, scrolling back and fast jumps all land on the same picture. The shown position eases
 * toward T; everything on screen is computed from the shown position, so going back shows the same landscape.
 *
 * Drawing happens on a small canvas (one canvas pixel = one art pixel) that is scaled up by a whole number with
 * smoothing off. Nothing here re-renders React: scroll and animation live in refs and requestAnimationFrame.
 */

type Scene = {
  sky: string;
  skyLow: string;
  mountain: string;
  mountainFar: string;
  forest: string;
  ground: string;
  groundDark: string;
  path: string;
  hills: { base: number; amp: number };
};

const scenes: Scene[] = [
  // 1 · grassland in spring
  { sky: "#bfe4f2", skyLow: "#eef7e6", mountain: "#9fbccb", mountainFar: "#c3d6df", forest: "#7fa88a", ground: "#8cc56a", groundDark: "#73ae57", path: "#d9c79a", hills: { base: 7, amp: 5 } },
  // 2 · forest
  { sky: "#b1d8c8", skyLow: "#e1efdc", mountain: "#7f9f8f", mountainFar: "#a8c2b4", forest: "#3d6c4e", ground: "#5e9a4c", groundDark: "#4b843d", path: "#b89b6a", hills: { base: 9, amp: 6 } },
  // 3 · warm mountain road
  { sky: "#f4d6a2", skyLow: "#fcefd2", mountain: "#c4946a", mountainFar: "#ddbb93", forest: "#7c8b57", ground: "#b8a37a", groundDark: "#9e8a63", path: "#5c5550", hills: { base: 14, amp: 9 } },
  // 4 · camp at dusk
  { sky: "#2b3262", skyLow: "#e99a68", mountain: "#4c4970", mountainFar: "#6a5f84", forest: "#2b3f3a", ground: "#3d593b", groundDark: "#2f4a2f", path: "#5a4a3a", hills: { base: 10, amp: 7 } },
];

/** Landscapes mix over T = k − BLEND_FROM … k − BLEND_TO before each boundary k, and the outfit changes behind
 *  the cover bush at T = k − SWAP. Both finish just before the boundary, so a top-bar jump (which lands exactly
 *  on k) shows a clean landscape with the traveller in plain view. */
const BLEND_FROM = 0.22;
const BLEND_TO = 0.02;
const SWAP = 0.05;

function hash(i: number, seed: number) {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function hex(c: string) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const lerp3 = (A: number[], B: number[], t: number) => A.map((v, i) => v + (B[i] - v) * t);
const rgb = (c: number[]) => `rgb(${c.map(Math.round).join(" ")})`;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Which two landscapes are on screen at trip position T, and how far the second has faded in. */
function sceneMix(T: number) {
  for (let k = 1; k <= 3; k++) {
    if (T >= k - BLEND_FROM && T < k - BLEND_TO)
      return { a: k - 1, b: k, t: smooth((T - (k - BLEND_FROM)) / (BLEND_FROM - BLEND_TO)) };
  }
  const s = clamp(Math.floor(T + BLEND_TO), 0, 3);
  return { a: s, b: s, t: 0 };
}

/** How far the landscape has moved at trip position T, in scene pixels at depth 1. */
function travel(T: number) {
  let d = 0;
  for (let k = 0; k < 4; k++) d += clamp(T - k, 0, 1) * cfg.sectionTravel * cfg.bgSpeed[k];
  return d;
}

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number };

export function TravelScene({
  sectionIds,
  navId,
  show,
  onSection,
}: {
  /** The four sections, in trip order */
  sectionIds: string[];
  /** The fixed top bar, so section starts line up with where the buttons scroll to */
  navId: string;
  /** False until the first-visit intro has finished */
  show: boolean;
  /** Called when the section under the scroll position changes (0–3) */
  onSection: (i: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onSectionRef = useRef(onSection);
  useEffect(() => {
    onSectionRef.current = onSection;
  }, [onSection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const off = document.createElement("canvas");
    const g = off.getContext("2d")!;
    loadSprites();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    // sizes
    let W = 160; // scene pixels
    let H = cfg.pixelRows;
    let zoom = 2;
    let groundY = H - 6;
    let mobile = false;
    let campX = 0;

    // scroll marks: the scroll position where each section starts (s0…s3)
    let marks = [0, 1, 2, 3];

    // state
    let shown = 0;
    let target = 0;
    let lastShown = 0;
    let dir = 1;
    let moving = false;
    let walkPhase = 0;
    let idlePhase = 0;
    let wind = 0;
    let fireClock = 0;
    let lastSection = -1;
    let raf = 0;
    let last = 0;
    const dust: Particle[] = [];
    const smoke: Particle[] = [];

    function measure() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      mobile = window.innerWidth < cfg.mobile.below;
      const rows = mobile ? cfg.mobile.pixelRows : cfg.pixelRows;
      zoom = Math.max(1, Math.round((rect.height * dpr) / rows));
      canvas!.width = Math.round(rect.width * dpr);
      canvas!.height = Math.round(rect.height * dpr);
      W = Math.ceil(canvas!.width / zoom);
      H = Math.ceil(canvas!.height / zoom);
      off.width = W;
      off.height = H;
      groundY = H - 6;
      // The camp reaches 13 px right of the tent's centre; keep it on screen.
      campX = Math.min(cfg.character.campX * W, W - 15);

      const navH = document.getElementById(navId)?.getBoundingClientRect().height ?? 0;
      const tops = sectionIds.map((id) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY - navH : 0;
      });
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const s3 = Math.min(tops[3] - window.innerHeight * 0.35, maxScroll - 2);
      marks = [0, Math.max(1, tops[1]), Math.max(2, tops[2]), Math.max(tops[2] + 1, s3)];
    }

    function tripAt(y: number) {
      if (y >= marks[3]) return 3;
      for (let i = 0; i < 3; i++) if (y < marks[i + 1]) return i + clamp((y - marks[i]) / (marks[i + 1] - marks[i]), 0, 1);
      return 3;
    }

    const charX = (T: number) => cfg.character.startX * W + (campX - cfg.character.startX * W) * (clamp(T, 0, 3) / 3);
    const dens = (n: number) => n * (mobile ? cfg.mobile.density : 1);

    /** Repeating props on one depth layer: cells along the world, each holding a prop or not. */
    function props(
      factor: number,
      cell: number,
      per100: number,
      seed: number,
      D: number,
      draw: (x: number, h: number, i: number) => void,
    ) {
      const chance = (dens(per100) * cell) / 100;
      if (chance <= 0) return;
      const shift = D * factor;
      const first = Math.floor((shift - 40) / cell);
      const lastCell = Math.ceil((shift + W + 40) / cell);
      for (let i = first; i <= lastCell; i++) {
        const h = hash(i, seed);
        if (h > chance) continue;
        draw(Math.round(i * cell + hash(i, seed + 1) * cell - shift), h, i);
      }
    }

    function drawLayers(s: number, alpha: number, D: number) {
      if (alpha <= 0) return;
      const sc = scenes[s];
      g.globalAlpha = alpha;
      const k = Math.min(s, 2); // density column (camp keeps the road scene's props)
      const windFrame = (i: number, fps: number) => Math.floor(wind * fps + hash(i, 9) * 3);

      // clouds 0.05
      props(cfg.parallax.clouds, 70, 60, 11 + s, D, (x, h) => {
        g.globalAlpha = alpha * (s === 3 ? 0.25 : 0.9);
        drawSprite(g, "cloud", 0, x, 6 + Math.round(h * 8));
        g.globalAlpha = alpha;
      });
      // far mountains 0.15 (a lighter far ridge, then the main ridge)
      for (const [f, colour, hill] of [
        [cfg.parallax.mountains * 0.6, sc.mountainFar, 1.25],
        [cfg.parallax.mountains, sc.mountain, 1],
      ] as const) {
        g.fillStyle = colour;
        const base = groundY - 2;
        for (let x = 0; x < W; x++) {
          const wx = x + D * f + (hill > 1 ? 400 : 0);
          const n = Math.sin(wx * 0.013 + s) * 0.6 + Math.sin(wx * 0.031 + s * 2) * 0.3 + Math.sin(wx * 0.071) * 0.1;
          const h = Math.round((sc.hills.base + sc.hills.amp * n) * hill * (mobile ? 0.8 : 1));
          g.fillRect(x, base - h, 1, h + 2);
        }
      }
      // far forest 0.35
      g.fillStyle = sc.forest;
      props(cfg.parallax.farForest, 5, cfg.density.farForest[k], 21 + s, D, (x, h) => {
        const th = 4 + Math.round(h * 40) % 5;
        for (let y = 0; y < th; y++) {
          const half = Math.round((y / th) * 2.5);
          g.fillRect(x - half, groundY - 3 - th + y, half * 2 + 1, 1);
        }
      });
      // ground and path
      g.fillStyle = sc.ground;
      g.fillRect(0, groundY - 2, W, H - groundY + 2);
      g.fillStyle = sc.groundDark;
      g.fillRect(0, groundY + 3, W, H - groundY - 3);
      g.fillStyle = sc.path;
      if (s === 2) {
        // road with moving centre dashes
        g.fillRect(0, groundY - 1, W, 4);
        g.fillStyle = "#e9d9a6";
        const off = Math.floor(D) % 12;
        for (let x = -off; x < W; x += 12) g.fillRect(x, groundY + 1, 5, 1);
      } else if (s !== 3) {
        g.fillRect(0, groundY, W, 2);
      }
      // near trees 0.7
      props(cfg.parallax.nearTrees, 22, cfg.density.nearTrees[k], 31 + s, D, (x, h, i) => {
        const pine = s === 1 ? h < 0.8 : s >= 2;
        drawSprite(g, pine ? "conifer" : "tree", windFrame(i, cfg.sprites.tree.fps * cfg.windSpeed), x, groundY - 1, i);
      });
      // bushes, grass and flowers on the ground 1.0
      props(cfg.parallax.ground, 18, cfg.density.bushes[k], 41 + s, D, (x, _h, i) => {
        drawSprite(g, "bush", windFrame(i, cfg.sprites.bush.fps * cfg.windSpeed), x, groundY - 1, i);
      });
      props(cfg.parallax.ground, 4, s === 2 ? 3 : 14, 51 + s, D, (x, _h, i) => {
        drawSprite(g, "grass", windFrame(i, cfg.sprites.grass.fps * cfg.windSpeed), x, groundY + (s === 2 ? 4 : 3), i);
      });
      props(cfg.parallax.ground, 3, cfg.density.flowers[k], 61 + s, D, (x, h, i) => {
        drawSprite(g, "flower", windFrame(i, cfg.sprites.flower.fps * cfg.windSpeed), x, groundY + 4, Math.floor(h * 97));
      });
      g.globalAlpha = 1;
    }

    /** Camp props sit on the ground layer at the spot reached at T = 3, so they roll in from the right. */
    function campProps(D: number, front: boolean) {
      const base = Math.round(campX + travel(3) - D);
      if (base - 80 > W) return;
      const y = groundY + 1;
      if (!front) {
        drawSprite(g, "truck", 0, base - 52, y - 1);
        drawSprite(g, "lantern", Math.floor(fireClock * cfg.sprites.lantern.fps), base - 31, y);
        drawSprite(g, "fire", Math.floor(fireClock * cfg.fps.fire), base - 12, y);
        return;
      }
      drawSprite(g, "tent", 0, base, y);
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const still = reduce.matches;

      target = tripAt(window.scrollY);
      shown = still ? target : shown + (target - shown) * (1 - Math.exp(-cfg.smoothing * dt));
      if (Math.abs(target - shown) < 0.0005) shown = target;
      const speed = Math.abs(shown - lastShown) / Math.max(dt, 0.001);
      if (shown !== lastShown) dir = shown > lastShown ? 1 : -1;
      lastShown = shown;
      moving = !still && speed > cfg.idleBelow && shown < 3;
      const mul = clamp(speed / 0.25, cfg.animSpeed.min, cfg.animSpeed.max);

      if (!still) {
        wind += dt * cfg.windSpeed;
        fireClock += dt;
      }

      const section = clamp(Math.floor(target + 1e-6), 0, 3);
      if (section !== lastSection) {
        lastSection = section;
        onSectionRef.current(section);
      }

      const T = shown;
      const D = travel(T);
      const m = sceneMix(T);
      const stage = T < 1 - SWAP ? 0 : T < 2 - SWAP ? 1 : T < 3 ? 2 : 3;
      const fps = [cfg.fps.walk, cfg.fps.hike, cfg.fps.scooter, cfg.fps.idle][stage];
      if (moving) walkPhase += dt * fps * mul;
      idlePhase += still ? 0 : dt * cfg.fps.idle;

      // sky, top to bottom
      const A = scenes[m.a];
      const B = scenes[m.b];
      for (let y = 0; y < groundY; y++) {
        const v = y / groundY;
        const top = lerp3(lerp3(hex(A.sky), hex(A.skyLow), v), lerp3(hex(B.sky), hex(B.skyLow), v), m.t);
        g.fillStyle = rgb(top);
        g.fillRect(0, y, W, 1);
      }
      // stars at camp
      const night = (m.b === 3 ? m.t : 0) + (m.a === 3 ? 1 : 0);
      if (night > 0) {
        for (let i = 0; i < 40; i++) {
          const blink = still ? 1 : 0.5 + 0.5 * Math.sin(wind * 2 + i);
          g.fillStyle = `rgb(255 250 230 / ${(night * blink * 0.9).toFixed(2)})`;
          g.fillRect(Math.floor(hash(i, 3) * W), Math.floor(hash(i, 4) * (groundY - 14)), 1, 1);
        }
      }

      drawLayers(m.a, m.a === m.b ? 1 : 1 - m.t, D);
      if (m.a !== m.b) drawLayers(m.b, m.t, D);

      campProps(D, false);

      // smoke and fireflies around the camp
      const campBase = campX + travel(3) - D;
      if (campBase - 80 < W) {
        if (!still && Math.random() < dt * 6)
          smoke.push({ x: -12, y: groundY - 10, vx: 1.5 + Math.random(), vy: -3 - Math.random() * 2, life: 0, max: 2.5 });
        for (let i = 0; i < 7; i++) {
          const fx = campBase - 70 + hash(i, 7) * 90 + Math.sin(wind * 0.7 + i * 2) * 6;
          const fy = groundY - 6 - hash(i, 8) * 14 + Math.sin(wind * 1.3 + i) * 3;
          const glow = still ? 0.7 : Math.max(0, Math.sin(wind * 2.2 + i * 1.7));
          g.fillStyle = `rgb(220 255 120 / ${(glow * night).toFixed(2)})`;
          g.fillRect(Math.round(fx), Math.round(fy), 1, 1);
        }
      }
      for (let i = smoke.length - 1; i >= 0; i--) {
        const p = smoke[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life > p.max) {
          smoke.splice(i, 1);
          continue;
        }
        g.fillStyle = `rgb(200 200 210 / ${(0.5 * (1 - p.life / p.max)).toFixed(2)})`;
        g.fillRect(Math.round(campBase + p.x), Math.round(p.y), 2, 2); // x is relative to the camp
      }

      // the traveller
      const x = Math.round(charX(T));
      const footY = groundY + 1;
      const back = moving && dir < 0;
      const draw = (name: Parameters<typeof drawSprite>[1], f: number, ox = 0) => {
        if (back) {
          g.save();
          g.translate(x * 2, 0);
          g.scale(-1, 1);
          drawSprite(g, name, f, x + ox, footY);
          g.restore();
        } else drawSprite(g, name, f, x + ox, footY);
      };
      const wf = Math.floor(walkPhase);
      const idf = Math.floor(idlePhase);
      if (stage === 0) draw(moving ? "girlWalk" : "girlIdle", moving ? wf : idf);
      if (stage === 1) draw(moving ? "hikerWalk" : "hikerIdle", moving ? wf : idf);
      if (stage === 2) {
        draw(moving ? "scooterRide" : "scooterIdle", moving ? wf : idf);
        if (moving && dir > 0 && Math.random() < dt * 30)
          dust.push({ x: x - 10, y: footY - 2, vx: -8 - Math.random() * 6, vy: -2 - Math.random() * 3, life: 0, max: 0.45 });
      }
      if (stage === 3) drawSprite(g, "campSit", idf, Math.round(campX - 22), footY);
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life > p.max) {
          dust.splice(i, 1);
          continue;
        }
        g.fillStyle = `rgb(226 205 160 / ${(0.8 * (1 - p.life / p.max)).toFixed(2)})`;
        g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
      }

      // the tent stands in front of the scooter as it parks
      campProps(D, true);

      // foreground bushes 1.2, in front of the traveller
      for (const s of m.a === m.b ? [m.a] : [m.a, m.b]) {
        if (s === 3) continue;
        g.globalAlpha = m.a === m.b ? 1 : s === m.a ? 1 - m.t : m.t;
        props(cfg.parallax.foreground, 30, cfg.density.foreground[s], 71 + s, D, (bx, _h, i) => {
          if (Math.abs(bx - x) < 14) return; // never hide her by chance; the cover bushes do that on purpose
          drawSprite(g, "bush", Math.floor(wind * cfg.sprites.bush.fps + i), bx, groundY + 5, i);
        });
        g.globalAlpha = 1;
      }
      // cover bushes: one per change of outfit, placed so it is in front of her exactly when she changes
      for (const k of [1 - SWAP, 2 - SWAP]) {
        const bx = charX(k) + travel(k) * cfg.parallax.foreground - D * cfg.parallax.foreground;
        if (bx < -20 || bx > W + 20) continue;
        drawSprite(g, "coverBush", Math.floor(wind * cfg.sprites.coverBush.fps + k), Math.round(bx), groundY + 4);
      }

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx.drawImage(off, 0, 0, W * zoom, H * zoom);
    }

    const start = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    measure();
    shown = lastShown = tripAt(window.scrollY);
    start();
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.documentElement);
    ro.observe(canvas);
    window.addEventListener("resize", measure);
    document.addEventListener("visibilitychange", onVisibility);
    document.fonts?.ready.then(measure);
    return () => {
      stop();
      ro.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [sectionIds, navId]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 transition-[opacity,translate] ease-out"
      style={{
        height: `max(${cfg.sceneMinPx}px, ${cfg.sceneHeight})`,
        opacity: show ? 1 : 0,
        translate: show ? "0 0" : "0 30%",
        transitionDuration: `${cfg.intro.sceneFadeMs}ms`,
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full [image-rendering:pixelated]" />
    </div>
  );
}
