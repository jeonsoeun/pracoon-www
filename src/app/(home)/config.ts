/**
 * Every tunable value of the journey page lives here.
 *
 * Units: "px" inside the scene means scene pixels (one block of the pixel art), not screen pixels. The scene is
 * drawn at `pixelRows` pixels tall and scaled up by a whole number, so the art stays crisp.
 */

/** One sprite: a transparent PNG sheet with frames side by side, left to right. Leave `src` empty to keep the
 *  placeholder shapes drawn in code. `anchor` is the point that stands on the ground (usually between the feet),
 *  measured from the frame's top-left corner, in sheet pixels. */
export type SpriteConfig = {
  src?: string;
  frameW: number;
  frameH: number;
  frames: number;
  /** Frames per second; for background props this is the wind sway speed */
  fps: number;
  anchor: { x: number; y: number };
};

export const journeyConfig = {
  /** Height of the travel scene fixed to the bottom of the screen (any CSS length) */
  sceneHeight: "10dvh",
  /** Never shorter than this many screen pixels, so the art stays readable on short screens */
  sceneMinPx: 64,
  /** How many scene pixels tall the scene is drawn at. Fewer rows = chunkier pixels */
  pixelRows: 44,

  intro: {
    /** First visit: "Loading my journey" stays up at least this long (ms), so it can be read */
    minLoadingMs: 1200,
    /** Then the travel scene appears over this long (ms) */
    sceneFadeMs: 600,
    /** Give up waiting for the fonts after this long (ms) and start anyway */
    maxWaitMs: 2000,
    /** The page opens at the bottom (the start of the trip) and scrolls itself back to the top over this long (ms),
     *  so the trip plays from the first job to now. Any wheel, touch, key or click stops it. */
    autoScrollMs: 5000,
    /** Pause on the motto, with the scene appearing, before the scroll up starts (ms) */
    autoScrollDelayMs: 600,
  },

  character: {
    /** Where she stands on the first screen, as a share of the screen width */
    startX: 0.05,
    /** Where the tent stands at camp, as a share of the screen width; moved left if the camp would not fit.
     *  The SUV parks just left of it, so that is where the journey ends. */
    campX: 0.85,
  },

  /** How fast the shown position catches up with the scroll position. Higher = snappier (per second) */
  smoothing: 7,
  /** Walking and riding animation speed follows scroll speed, between these multiples of the base fps */
  animSpeed: { min: 0.6, max: 1.8 },
  /** Below this speed (scene progress per second) she counts as standing still and breathes instead */
  idleBelow: 0.02,

  /** Frames per second of each animation */
  fps: { walk: 8, hike: 7, scooter: 12, drive: 10, idle: 3.5, fire: 8 },

  /** How far the landscape moves per stage, at speed 1 = `sectionTravel` (university walk 0.35, hike 0.8, scooter 2, SUV 2.6, camp 0) */
  bgSpeed: [0.35, 0.8, 2, 2.6, 0] as const,
  /** How much of the walk across the screen each travelling stage covers (university, Neowiz, NEOPLY, H LAB). The
   *  university is one short screen, so it covers less; otherwise the walker would rush across it. */
  stageShare: [0.35, 1, 1, 1] as const,
  /** Distance of one stage at speed 1, in scene pixels */
  sectionTravel: 520,

  /** Depth: how much of the travel each layer moves */
  parallax: { clouds: 0.05, mountains: 0.15, farForest: 0.35, nearTrees: 0.7, ground: 1, foreground: 1.2 },

  /** Props per 100 scene pixels, per stage (walk, hike, scooter, SUV, camp) */
  density: {
    flowers: [9, 2, 1, 0, 1],
    nearTrees: [0.9, 2.4, 1.2, 0.5, 1.2],
    farForest: [0, 7, 3, 0.6, 3],
    bushes: [0.5, 1.6, 0.6, 0.3, 0.6],
    foreground: [0.25, 0.8, 0.2, 0.08, 0],
  },

  /** Wind clock speed; 1 = the sway plays at each sprite's own fps. Runs on its own, not with the scroll */
  windSpeed: 1,

  /** Phones (narrower than `below` CSS pixels): fewer, bigger pixels and fewer props */
  /** Phones (narrower than `below` px, Tailwind's `sm`): the scene is `sceneHeightPx` tall, so it covers less of
   *  a small screen; 60 px still fits the 24 px sprites at every pixel density. */
  mobile: { below: 640, pixelRows: 36, density: 0.6, sceneHeightPx: 60 },

  /** Swap any placeholder for a sprite sheet by setting `src` (e.g. "/journey/girl-walk.png") */
  sprites: {
    girlWalk: { frameW: 16, frameH: 22, frames: 4, fps: 8, anchor: { x: 8, y: 22 } },
    girlIdle: { frameW: 16, frameH: 22, frames: 2, fps: 3.5, anchor: { x: 8, y: 22 } },
    hikerWalk: { frameW: 18, frameH: 24, frames: 4, fps: 7, anchor: { x: 9, y: 24 } },
    hikerIdle: { frameW: 18, frameH: 24, frames: 2, fps: 3.5, anchor: { x: 9, y: 24 } },
    scooterRide: { frameW: 30, frameH: 24, frames: 4, fps: 12, anchor: { x: 15, y: 24 } },
    scooterIdle: { frameW: 30, frameH: 24, frames: 2, fps: 3.5, anchor: { x: 15, y: 24 } },
    campSit: { frameW: 16, frameH: 20, frames: 2, fps: 3.5, anchor: { x: 8, y: 20 } },
    suv: { frameW: 40, frameH: 20, frames: 1, fps: 1, anchor: { x: 20, y: 20 } },
    suvDrive: { frameW: 40, frameH: 20, frames: 4, fps: 10, anchor: { x: 20, y: 20 } },
    /** Kept for a later stage; not on screen yet. */
    pickup: { frameW: 40, frameH: 20, frames: 1, fps: 1, anchor: { x: 20, y: 20 } },
    tent: { frameW: 26, frameH: 16, frames: 1, fps: 1, anchor: { x: 13, y: 16 } },
    fire: { frameW: 10, frameH: 12, frames: 3, fps: 8, anchor: { x: 5, y: 12 } },
    lantern: { frameW: 6, frameH: 16, frames: 2, fps: 4, anchor: { x: 3, y: 16 } },
    tree: { frameW: 18, frameH: 26, frames: 3, fps: 2, anchor: { x: 9, y: 26 } },
    conifer: { frameW: 12, frameH: 28, frames: 3, fps: 2, anchor: { x: 6, y: 28 } },
    palm: { frameW: 18, frameH: 28, frames: 3, fps: 2, anchor: { x: 8, y: 28 } },
    bush: { frameW: 14, frameH: 8, frames: 2, fps: 2.5, anchor: { x: 7, y: 8 } },
    coverBush: { frameW: 26, frameH: 26, frames: 2, fps: 2.5, anchor: { x: 13, y: 26 } },
    flower: { frameW: 3, frameH: 5, frames: 3, fps: 3, anchor: { x: 1, y: 5 } },
    grass: { frameW: 3, frameH: 3, frames: 3, fps: 3, anchor: { x: 1, y: 3 } },
    cloud: { frameW: 24, frameH: 7, frames: 1, fps: 1, anchor: { x: 12, y: 7 } },
  } satisfies Record<string, SpriteConfig>,
};

export type SpriteName = keyof typeof journeyConfig.sprites;
