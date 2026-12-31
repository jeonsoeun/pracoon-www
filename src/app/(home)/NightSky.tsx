"use client";

/**
 * The right side of the About screen: a small pixel half moon and a constellation of the career. Each star is a link to its section; the stars twinkle. Everything is drawn on a
 * pixel grid (crisp squares) so it matches the travel scene. Under reduced motion nothing moves.
 */

/** Pixel half moon, 28 × 28 cells: the lit part of a disc with a second, offset disc taken out of its left side,
 *  so it reads as a moon at small size. A paler rim lights its outer edge. */
function Moon() {
  const cells: [number, number, boolean][] = [];
  for (let y = 0; y < 28; y++)
    for (let x = 0; x < 28; x++) {
      const outer = (x - 13.5) ** 2 + (y - 13.5) ** 2;
      const bite = (x - 5) ** 2 + (y - 11) ** 2;
      if (outer <= 13.6 ** 2 && bite > 12.5 ** 2) cells.push([x, y, outer > 12.2 ** 2]);
    }
  return (
    <svg viewBox="0 0 28 28" className="size-full" shapeRendering="crispEdges" aria-hidden>
      {cells.map(([x, y, rim]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={rim ? "#f4dc98" : "#fff2c8"} />
      ))}
    </svg>
  );
}

/** A pixel star, 7 × 7 cells: a cross with a bright core. */
function PixelStar() {
  const cells = [[3, 0], [3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [3, 6], [0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3], [2, 2], [4, 2], [2, 4], [4, 4]];
  return (
    <svg viewBox="0 0 7 7" className="size-full" shapeRendering="crispEdges" aria-hidden>
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#fffaf0" />
      ))}
    </svg>
  );
}

/** The career as a constellation, newest at the top. Positions are percentages of the box. */
const points = [
  { id: "hlab", label: "H LAB", x: 10, y: 8, side: "right" },
  { id: "neoply", label: "NEOPLY", x: 88, y: 30, side: "left" },
  { id: "neowiz", label: "Neowiz", x: 20, y: 62, side: "right" },
  { id: "school", label: "Konkuk Univ.", x: 66, y: 94, side: "left" },
] as const;

export function NightSky({ onGo }: { onGo: (id: string, e: React.MouseEvent) => void }) {
  return (
    <div className="relative grid h-full min-h-[20rem] grid-rows-[auto_1fr] gap-2 lg:min-h-[32rem]">
      <div className="size-14 justify-self-end lg:size-[84px]">
        <Moon />
      </div>
      <nav aria-label="Career" className="relative mx-auto w-full max-w-[26rem]">
        <svg aria-hidden className="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline
            points={points.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke="#fffaf0"
            strokeOpacity={0.55}
            strokeWidth={2}
            strokeDasharray="6 6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {points.map((p, i) => (
          <a
            key={p.id}
            href={`#${p.id}`}
            onClick={(e) => onGo(p.id, e)}
            className={`group absolute flex -translate-y-1/2 items-center gap-3 ${p.side === "left" ? "-translate-x-full flex-row-reverse" : ""}`}
            style={{ left: `${p.x}%`, top: `${p.y}%`, marginLeft: p.side === "left" ? "1.25rem" : "-1.25rem" }}
          >
            <span
              className="block size-10 animate-[twinkle_2.8s_ease-in-out_infinite] transition-transform group-hover:scale-125 motion-reduce:animate-none"
              style={{ animationDelay: `${i * 0.7}s` }}
            >
              <PixelStar />
            </span>
            <span className="font-display text-2xl whitespace-nowrap text-[#fffaf0] underline-offset-4 group-hover:underline sm:text-3xl">{p.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
