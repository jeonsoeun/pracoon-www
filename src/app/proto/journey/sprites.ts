import { journeyConfig, type SpriteName } from "./config";

/*
 * Sprite drawing. Each sprite is drawn with its anchor (usually the point between the feet) on (x, y), in scene
 * pixels. If its config has a `src`, frames come from that PNG sheet; otherwise the placeholder shapes below are
 * drawn. Placeholders are deliberately plain blocks of colour so they are easy to tell apart from real art.
 */

type Ctx = CanvasRenderingContext2D;

const images = new Map<string, HTMLImageElement>();

/** Starts loading every sprite sheet that has a `src`. Sheets that fail to load keep their placeholder. */
export function loadSprites() {
  for (const s of Object.values(journeyConfig.sprites)) {
    const src = (s as { src?: string }).src;
    if (!src || images.has(src)) continue;
    const img = new Image();
    img.src = src;
    images.set(src, img);
  }
}

function r(ctx: Ctx, c: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
}

function disc(ctx: Ctx, c: string, cx: number, cy: number, rad: number) {
  ctx.fillStyle = c;
  const R = Math.ceil(rad);
  for (let dy = -R; dy <= R; dy++)
    for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= rad * rad) ctx.fillRect(cx + dx, cy + dy, 1, 1);
}

const skin = "#f1c7a0";
const hair = "#3a281e";
const shoe = "#2a2523";
/** The traveller is the same person all the way: one top colour, one trouser colour, the same chin-length bob.
 *  Only the gear changes (backpack, hat, helmet, vehicle). */
const me = { top: "#e96b6b", topDark: "#c95454", pants: "#3d4f7a" };

/** Two legs for a walking person. a and b are the x of each leg (local), y0 is the hip line. */
function legs(ctx: Ctx, a: number, b: number, y0: number, len: number, pants: string) {
  r(ctx, pants, a, y0, 2, len);
  r(ctx, pants, b, y0, 2, len);
  r(ctx, shoe, a, y0 + len, 3, 1);
  r(ctx, shoe, b, y0 + len, 3, 1);
}

const walkLegs: [number, number][] = [
  [5, 10],
  [7, 8],
  [10, 5],
  [8, 7],
];

type Draw = (ctx: Ctx, frame: number, variant: number) => void;

/** Placeholders, in local frame coordinates (0,0 = top-left of the frame). */
const placeholders: Record<SpriteName, Draw> = {
  girlWalk(ctx, f) {
    const bob = f % 2 === 1 ? -1 : 0;
    const [a, b] = walkLegs[f % 4];
    legs(ctx, a, b, 15, 5, me.pants);
    ctx.save();
    ctx.translate(0, bob);
    r(ctx, "#f2b134", 3, 8, 3, 5); // small backpack
    r(ctx, me.top, 5, 8, 6, 7); // shirt
    r(ctx, skin, f % 2 ? 9 : 10, 10, 2, 3); // arm
    r(ctx, hair, 5, 1, 6, 3);
    r(ctx, hair, 4, 2, 3, 6); // chin-length bob
    r(ctx, skin, 6, 3, 5, 5);
    r(ctx, "#222", 9, 5, 1, 1);
    ctx.restore();
  },
  girlIdle(ctx, f) {
    legs(ctx, 6, 9, 15, 5, me.pants);
    const up = f % 2 ? -1 : 0;
    r(ctx, "#f2b134", 3, 8 + up, 3, 5);
    r(ctx, me.top, 5, 8 + up, 6, 7 - up);
    r(ctx, hair, 5, 1 + up, 6, 3);
    r(ctx, hair, 4, 2 + up, 3, 6);
    r(ctx, skin, 6, 3 + up, 5, 5);
    r(ctx, "#222", 9, 5 + up, 1, 1);
  },
  hikerWalk(ctx, f) {
    const bob = f % 2 === 1 ? 0 : 1; // heavier: sinks on each step
    const [a, b] = walkLegs[f % 4];
    legs(ctx, a + 1, b + 1, 17, 6, me.pants);
    ctx.save();
    ctx.translate(0, bob);
    r(ctx, "#8a6a4a", 1, 5, 6, 12); // big pack
    r(ctx, "#6b8fb5", 1, 3, 7, 2); // bedroll
    r(ctx, me.top, 6, 9, 6, 8); // shirt
    r(ctx, skin, f % 2 ? 10 : 11, 11, 2, 3);
    r(ctx, hair, 5, 4, 3, 5); // bob under the hat
    r(ctx, skin, 7, 4, 5, 5);
    r(ctx, "#222", 10, 6, 1, 1);
    r(ctx, "#8a6a3a", 5, 3, 10, 1); // hat brim
    r(ctx, "#8a6a3a", 7, 1, 6, 2); // hat crown
    ctx.restore();
  },
  hikerIdle(ctx, f) {
    legs(ctx, 7, 10, 17, 6, me.pants);
    const up = f % 2 ? -1 : 0;
    r(ctx, "#8a6a4a", 1, 5 + up, 6, 12);
    r(ctx, "#6b8fb5", 1, 3 + up, 7, 2);
    r(ctx, me.top, 6, 9 + up, 6, 8 - up);
    r(ctx, hair, 5, 4 + up, 3, 5);
    r(ctx, skin, 7, 4 + up, 5, 5);
    r(ctx, "#222", 10, 6 + up, 1, 1);
    r(ctx, "#8a6a3a", 5, 3 + up, 10, 1);
    r(ctx, "#8a6a3a", 7, 1 + up, 6, 2);
  },
  scooterRide(ctx, f) {
    scooter(ctx, f, [0, 1, 0, 0][f % 4]);
  },
  scooterIdle(ctx, f) {
    scooter(ctx, 0, f % 2 ? -1 : 0, true);
  },
  campSit(ctx, f) {
    const up = f % 2 ? -1 : 0;
    // chair
    r(ctx, "#2f6f8f", 2, 6, 2, 9);
    r(ctx, "#2f6f8f", 2, 13, 10, 2);
    r(ctx, "#5b5b5b", 3, 15, 1, 5);
    r(ctx, "#5b5b5b", 11, 15, 1, 5);
    // person
    r(ctx, me.pants, 7, 12, 6, 2); // thighs
    r(ctx, me.pants, 12, 13, 2, 5); // shins
    r(ctx, shoe, 12, 18, 3, 1);
    r(ctx, me.top, 4, 6 + up, 6, 7 - up); // top
    r(ctx, skin, 8, 9 + up, 3, 2); // hands holding a cup
    r(ctx, "#f4f1e8", 10, 8 + up, 2, 2);
    r(ctx, hair, 4, 0 + up, 6, 3);
    r(ctx, hair, 3, 1 + up, 3, 6); // bob
    r(ctx, skin, 5, 2 + up, 5, 4);
    r(ctx, "#222", 8, 3 + up, 1, 1);
  },
  suv(ctx) {
    suv(ctx, 0, 0, false);
  },
  suvDrive(ctx, f) {
    suv(ctx, f, [0, -1, 0, 0][f % 4], true);
  },
  pickup(ctx) {
    pickup(ctx, 0, 0, false);
  },
  tent(ctx) {
    for (let y = 0; y < 16; y++) {
      const half = Math.round(y * 0.8);
      r(ctx, "#e0a43a", 13 - half, y, half, 1);
      r(ctx, "#c4862a", 13, y, half + 1, 1);
    }
    for (let y = 7; y < 16; y++) {
      const half = Math.round((y - 7) * 0.45);
      r(ctx, "#5a3a1a", 13 - half, y, half * 2 + 1, 1);
    }
  },
  fire(ctx, f) {
    r(ctx, "#6b4226", 0, 10, 10, 2);
    r(ctx, "#8a5a36", 2, 9, 6, 1);
    const shapes = [
      [3, 2, 4, 7],
      [2, 3, 6, 6],
      [4, 1, 3, 8],
    ][f % 3];
    r(ctx, "#e2512b", shapes[0], shapes[1] + 2, shapes[2], shapes[3] - 1);
    r(ctx, "#f39a2b", shapes[0] + 1, shapes[1] + 4, Math.max(1, shapes[2] - 2), shapes[3] - 4);
    r(ctx, "#ffe27a", 4, 7, 2, 2);
  },
  lantern(ctx, f) {
    r(ctx, "#3a3a3a", 2, 4, 2, 12);
    r(ctx, "#3a3a3a", 1, 0, 4, 1);
    r(ctx, f % 2 ? "#ffd86b" : "#ffe9a3", 1, 1, 4, 3);
  },
  tree(ctx, f, v) {
    const sway = [0, 1, 0][f % 3];
    r(ctx, "#6b4a2f", 8, 15, 3, 11);
    const leaf = v % 2 ? "#5fa052" : "#6fb35a";
    disc(ctx, leaf, 9 + sway, 9, 7);
    disc(ctx, "#4f8f45", 6 + sway, 11, 4);
    disc(ctx, "#86c46c", 11 + sway, 6, 3);
  },
  conifer(ctx, f, v) {
    const sway = [0, 1, 0][f % 3];
    r(ctx, "#5a3d27", 5, 23, 2, 5);
    const c = v % 2 ? "#2f6b45" : "#3a7a4e";
    for (let y = 0; y < 24; y++) {
      const tier = y % 8;
      const half = Math.min(6, Math.round(1 + tier * 0.6 + y * 0.12));
      const shift = y < 8 ? sway : 0;
      r(ctx, c, 6 - half + shift, y, half * 2, 1);
    }
  },
  palm(ctx, f, v) {
    const sway = [0, 1, 0][f % 3];
    // slightly leaning trunk
    for (let y = 8; y < 28; y++) r(ctx, y % 3 ? "#8a6a44" : "#74573a", 7 + Math.round((28 - y) * 0.08), y, 2, 1);
    const c = v % 2 ? "#4f8a3f" : "#5c9a48";
    const cx = 9 + sway;
    for (const [dx, dy, len] of [[-1, 0, 7], [1, 0, 7], [-1, 1, 5], [1, 1, 5]] as const)
      for (let i = 0; i < len; i++) r(ctx, c, cx + dx * i - (dx < 0 ? 1 : 0), 7 + Math.round(i * i * 0.09) + dy * 2, 2, 1);
    r(ctx, c, cx - 1, 5, 3, 3);
    r(ctx, "#6b4a2a", cx - 1, 8, 1, 1); // dates
    r(ctx, "#6b4a2a", cx + 1, 8, 1, 1);
  },
  bush(ctx, f, v) {
    const sway = f % 2;
    const c = v % 2 ? "#4f8f45" : "#5d9e4e";
    disc(ctx, c, 4, 5, 3.5);
    disc(ctx, c, 9, 4 + sway, 4);
    r(ctx, c, 1, 6, 12, 2);
  },
  coverBush(ctx, f) {
    const sway = f % 2;
    disc(ctx, "#3f7d3c", 13, 16, 10);
    disc(ctx, "#4f924a", 9 + sway, 11, 7);
    disc(ctx, "#5ea656", 16 + sway, 8, 6);
    r(ctx, "#3f7d3c", 2, 20, 22, 6);
  },
  flower(ctx, f, v) {
    const sway = [0, 1, 0][f % 3];
    r(ctx, "#4f8f45", 1, 2, 1, 3);
    r(ctx, ["#f28bb3", "#ffffff", "#f6d34a", "#b58cf0"][v % 4], sway, 0, 3, 2);
  },
  grass(ctx, f) {
    const sway = [0, 1, 0][f % 3];
    r(ctx, "#4f8f45", 0, 1, 1, 2);
    r(ctx, "#5fa052", 1 + sway, 0, 1, 3);
    r(ctx, "#4f8f45", 2, 1, 1, 2);
  },
  cloud(ctx) {
    r(ctx, "#ffffff", 4, 3, 18, 4);
    r(ctx, "#ffffff", 8, 1, 8, 2);
    r(ctx, "#ffffff", 14, 0, 4, 1);
    r(ctx, "#eef4f8", 4, 6, 18, 1);
  },
};

/** Turning wheels for the cars: a dark tyre, a light hub and one spoke that turns with the frame. */
function wheels(ctx: Ctx, f: number, xs: number[], turning: boolean) {
  for (const cx of xs) {
    disc(ctx, "#1f1f1f", cx, 15, 4.5);
    disc(ctx, "#9a9a9a", cx, 15, 1.5);
    if (!turning) continue;
    const k = f % 4;
    if (k === 0) r(ctx, "#6a6a6a", cx, 12, 1, 7);
    if (k === 1) for (let i = -3; i <= 3; i++) r(ctx, "#6a6a6a", cx + i, 15 - i, 1, 1);
    if (k === 2) r(ctx, "#6a6a6a", cx - 3, 15, 7, 1);
    if (k === 3) for (let i = -3; i <= 3; i++) r(ctx, "#6a6a6a", cx + i, 15 + i, 1, 1);
  }
}

/** Boxy red SUV, facing right, in the red of the first camp truck: a spare wheel on the back, gear on the roof rack.
 *  `driving` adds the driver and turning wheels; `dy` bobs the body. */
function suv(ctx: Ctx, f: number, dy: number, driving: boolean) {
  const body = "#c94f3d";
  const dark = "#a8402f";
  r(ctx, "#2a2a2a", 0, 14, 40, 2); // underside shadow
  wheels(ctx, f, [9, 30], driving);
  ctx.save();
  ctx.translate(0, dy);
  disc(ctx, "#2a2a2a", 2, 9, 3); // spare wheel on the back door
  r(ctx, body, 3, 3, 27, 11); // cabin, one box from back to windscreen
  r(ctx, body, 29, 7, 9, 7); // bonnet
  r(ctx, "#9fd0e6", 5, 4, 7, 4); // back window
  r(ctx, "#9fd0e6", 13, 4, 7, 4); // rear door window
  r(ctx, "#9fd0e6", 21, 4, 7, 4); // front door window
  if (driving) {
    r(ctx, hair, 23, 4, 4, 1); // the driver: same bob and top
    r(ctx, hair, 23, 5, 1, 3);
    r(ctx, skin, 24, 5, 3, 3);
    r(ctx, me.top, 23, 7, 4, 1);
  }
  r(ctx, dark, 3, 10, 35, 1); // waist line
  r(ctx, dark, 20, 8, 1, 6); // door gap
  r(ctx, "#3a3a3a", 36, 12, 3, 2); // bumper
  r(ctx, "#f6e27a", 37, 8, 2, 2); // headlight
  r(ctx, "#3a3a3a", 4, 2, 24, 1); // roof rack
  r(ctx, "#8a6a4a", 7, 0, 8, 2); // bags on the rack
  r(ctx, "#6b8fb5", 16, 1, 6, 1);
  ctx.restore();
}

/** Offroad pickup, facing right. `driving` adds the driver and turning wheels; `dy` bobs the body. */
function pickup(ctx: Ctx, f: number, dy: number, driving: boolean) {
  const body = "#6d7f4b";
  const dark = "#56663b";
  r(ctx, "#2a2a2a", 0, 14, 40, 2); // underside shadow
  wheels(ctx, f, [8, 31], driving);
  ctx.save();
  ctx.translate(0, dy);
  r(ctx, body, 2, 7, 15, 7); // bed
  r(ctx, dark, 2, 7, 15, 1);
  r(ctx, "#8a6a4a", 4, 4, 6, 3); // gear in the bed
  r(ctx, "#6b8fb5", 10, 5, 5, 2);
  r(ctx, body, 16, 3, 14, 11); // cab
  r(ctx, "#9fd0e6", 18, 4, 10, 4); // windows
  r(ctx, body, 22, 4, 1, 4);
  if (driving) {
    r(ctx, hair, 23, 4, 4, 1); // the driver: same bob and top
    r(ctx, hair, 23, 5, 1, 3);
    r(ctx, skin, 24, 5, 3, 3);
    r(ctx, me.top, 23, 7, 4, 1);
  }
  r(ctx, body, 29, 7, 9, 7); // hood
  r(ctx, dark, 16, 10, 22, 1);
  r(ctx, "#f6e27a", 37, 8, 2, 2); // headlight
  r(ctx, "#3a3a3a", 17, 1, 12, 1); // roof rack
  r(ctx, "#3a3a3a", 18, 2, 1, 1);
  r(ctx, "#3a3a3a", 27, 2, 1, 1);
  ctx.restore();
}

function scooter(ctx: Ctx, f: number, dy: number, still = false) {
  // wheels stay on the ground; spokes turn with the frame
  for (const cx of [6, 24]) {
    disc(ctx, "#222", cx, 20, 3.5);
    disc(ctx, "#bdbdbd", cx, 20, 1.2);
    if (!still) {
      const k = f % 4;
      if (k === 0) r(ctx, "#8a8a8a", cx, 17, 1, 7);
      if (k === 1) for (let i = -2; i <= 2; i++) r(ctx, "#8a8a8a", cx + i, 20 - i, 1, 1);
      if (k === 2) r(ctx, "#8a8a8a", cx - 3, 20, 7, 1);
      if (k === 3) for (let i = -2; i <= 2; i++) r(ctx, "#8a8a8a", cx + i, 20 + i, 1, 1);
    }
  }
  ctx.save();
  ctx.translate(0, dy);
  // body: rounded rear cowl, floorboard, leg shield, steering column
  r(ctx, "#8fd0c4", 2, 13, 12, 5);
  r(ctx, "#8fd0c4", 3, 12, 10, 1);
  r(ctx, "#79b9ad", 2, 17, 12, 1);
  r(ctx, "#8fd0c4", 10, 17, 11, 2);
  r(ctx, "#8fd0c4", 19, 9, 4, 9);
  r(ctx, "#79b9ad", 21, 5, 2, 4);
  r(ctx, "#cfcfcf", 18, 5, 7, 1); // handlebar
  r(ctx, "#fff2a8", 24, 7, 2, 2); // headlight
  r(ctx, "#5a3a2a", 4, 11, 9, 2); // seat
  // rider, seated, with helmet
  r(ctx, me.pants, 10, 13, 9, 2); // thigh
  r(ctx, me.pants, 17, 14, 2, 3); // shin
  r(ctx, me.top, 7, 5, 6, 7); // top
  r(ctx, me.topDark, 12, 6, 7, 2); // arm to handlebar
  r(ctx, hair, 8, 3, 3, 4); // bob under the helmet
  r(ctx, skin, 10, 3, 4, 3);
  r(ctx, "#f5f5f5", 7, 0, 7, 4); // helmet
  r(ctx, "#333", 12, 2, 3, 1); // visor
  ctx.restore();
}

/** Draw a sprite with its anchor on (x, y). `frame` wraps around the sprite's frame count. */
export function drawSprite(ctx: Ctx, name: SpriteName, frame: number, x: number, y: number, variant = 0) {
  const s = journeyConfig.sprites[name] as (typeof journeyConfig.sprites)[SpriteName] & { src?: string };
  const fr = ((frame % s.frames) + s.frames) % s.frames;
  const left = Math.round(x - s.anchor.x);
  const top = Math.round(y - s.anchor.y);
  const img = s.src ? images.get(s.src) : undefined;
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, fr * s.frameW, 0, s.frameW, s.frameH, left, top, s.frameW, s.frameH);
    return;
  }
  ctx.save();
  ctx.translate(left, top);
  placeholders[name](ctx, fr, variant);
  ctx.restore();
}
