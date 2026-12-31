"use client";

/**
 * The "More details" button on each station and the panel it opens. The panel is a native modal <dialog>, so the
 * page stays where it was underneath: Escape, the close button or a click outside the panel closes it, and focus
 * returns to the button. It shows the project's overview, the full work list, the problems solved and every skill.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/content/projects";

/** Square pixel icons, drawn on the same 7-cell grid as the station icons. */
function Icon({ name, className }: { name: "plus" | "close"; className: string }) {
  const cells =
    name === "plus"
      ? [[3, 0], [3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [3, 6], [0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3]]
      : [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [6, 0], [5, 1], [4, 2], [2, 4], [1, 5], [0, 6]];
  return (
    <svg aria-hidden viewBox="0 0 7 7" className={className} shapeRendering="crispEdges" fill="currentColor">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
      ))}
    </svg>
  );
}

function Heading({ children }: { children: string }) {
  return <h3 className="font-display text-2xl leading-tight sm:text-3xl">{children}</h3>;
}

export function Details({ p, c, badge }: { p: Project; c: string; badge: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = `details-${p.slug}`;

  // Keep the page behind the panel from scrolling while it is open.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [open]);

  const show = () => {
    ref.current?.showModal();
    setOpen(true);
  };

  const { detail } = p;
  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        style={{ "--c": c } as CSSProperties}
        className="group inline-flex min-h-12 w-fit cursor-pointer items-center gap-3 border-4 border-[#22203a] bg-[#22203a] px-5 font-label text-base text-[#fffaf0] shadow-[4px_4px_0_0_var(--c)] transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--c)] active:translate-x-1 active:translate-y-1 active:shadow-none"
      >
        More details
        <Icon name="plus" className="size-4 transition-transform group-hover:rotate-90" />
      </button>

      <dialog
        ref={ref}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        // A click on the dimmed area outside the panel lands on the <dialog> itself and closes it.
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-auto max-h-[min(52rem,90dvh)] w-[min(56rem,calc(100vw-2rem))] overflow-hidden border-4 border-[#22203a] bg-[#fffaf0] p-0 text-[#22203a] shadow-[8px_8px_0_0_#22203a] backdrop:bg-[#22203a]/60 open:flex open:flex-col"
      >
        <div className="flex items-center gap-3 border-b-4 border-[#22203a] px-5 py-3 sm:px-8" style={{ background: c }}>
          <p className="min-w-0 flex-1 truncate font-label text-sm text-white sm:text-base">
            {p.companyLabel} · {p.period} · {p.status}
          </p>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="grid size-11 shrink-0 cursor-pointer place-items-center border-4 border-[#22203a] bg-[#fffaf0] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
          >
            <Icon name="close" className="size-4" />
            <span className="sr-only">Close details</span>
          </button>
        </div>

        <div className="grid gap-10 overflow-y-auto overscroll-contain px-5 py-8 sm:px-8 sm:py-10">
          <header className="grid gap-4">
            <h2 id={titleId} className="font-display text-4xl leading-[1.02] sm:text-5xl">
              {p.title}
            </h2>
            <p className="max-w-[62ch] text-lg leading-relaxed text-[#22203a]/85">{detail.overview}</p>
          </header>

          <section className="grid gap-4">
            <Heading>What I did</Heading>
            <ul className="grid max-w-[68ch] gap-3 text-lg leading-relaxed">
              {detail.work.map((w) => (
                <li key={w} className="grid grid-cols-[1.5rem_1fr]">
                  <span aria-hidden className="mt-[0.6em] size-2.5" style={{ background: c }} />
                  {w}
                </li>
              ))}
            </ul>
          </section>

          {detail.challenges.length > 0 && (
            <section className="grid gap-5">
              <Heading>Problems I solved</Heading>
              <div className="grid gap-5">
                {detail.challenges.map((ch) => (
                  <article key={ch.title} className="grid gap-3 border-4 border-[#22203a] bg-white p-5 sm:p-6">
                    <h4 className="font-display text-xl leading-snug">{ch.title}</h4>
                    <dl className="grid gap-3 leading-relaxed sm:grid-cols-[6rem_1fr] sm:gap-x-4">
                      {(
                        [
                          ["Problem", ch.problem],
                          ["Cause", ch.cause],
                          ["Fix", ch.fix],
                        ] as const
                      ).map(([k, v]) => (
                        <div key={k} className="contents">
                          <dt className="font-label text-sm text-[#22203a]/70 sm:pt-0.5">{k}</dt>
                          <dd className="-mt-2 sm:mt-0">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="grid gap-4">
            <Heading>Skills</Heading>
            <ul className="flex flex-wrap gap-2">
              {p.skills.map((s) => (
                <li key={s} className="border-2 border-[#22203a] px-2.5 py-1 font-label text-sm text-white" style={{ background: badge }}>
                  {s}
                </li>
              ))}
            </ul>
          </section>

          {detail.reflection && <p className="max-w-[62ch] text-lg leading-relaxed">{detail.reflection}</p>}
        </div>
      </dialog>
    </>
  );
}
