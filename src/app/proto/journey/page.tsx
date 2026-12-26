"use client";

import Link from "next/link";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ProjectImage } from "@/components/ProjectImage";
import { profile } from "@/content/profile";
import { projects, type Project } from "@/content/projects";
import { journeyConfig as cfg } from "./config";
import { TravelScene } from "./TravelScene";

/** The four legs of the trip, top to bottom. Projects inside each run oldest first, like the walk. */
const legs = [
  {
    id: "neowiz",
    nav: "Neowiz",
    meta: "Apr 2018 – Dec 2021 · Seoul, Korea",
    title: "Neowiz",
    intro:
      "Joined as an intern in 2018 and spent three and a half years as a frontend engineer, building blockchain casino games and moving the Pmang web services to AWS.",
    slugs: ["blockchain-casino", "pmang-aws"],
  },
  {
    id: "neoply",
    nav: "NEOPLY",
    meta: "Dec 2021 – 2025 · Pangyo, then Abu Dhabi",
    title: "NEOPLY",
    intro:
      "The team behind the NEOPIN wallet. I joined to build its DeFi service, and kept running it after the team moved to Abu Dhabi as H LAB in November 2022.",
    slugs: ["neopin-defi"],
  },
  {
    id: "hlab",
    nav: "H LAB",
    meta: "Nov 2022 – now · Abu Dhabi, UAE",
    title: "H LAB",
    intro:
      "The same team, now in Abu Dhabi. After NEOPIN DeFi I built a multichain staking service, a real estate platform, a bulk token sender, an AI chess tournament and now a custody and OTC platform.",
    slugs: ["stablez", "dubai-real-estate", "megasender", "ai-chess", "custody-otc"],
  },
  { id: "about", nav: "About", meta: "", title: "", intro: "", slugs: [] as string[] },
] as const;

const sectionIds = legs.map((l) => l.id);
const NAV_ID = "journey-nav";
const SEEN_KEY = "journey-intro-seen";
/** The first-visit script adds this style to <head> (not an attribute on a React element, which would break
 *  hydration); the page removes it once it has taken over. */
const STYLE_ID = "journey-intro-style";

/** Runs before the page paints on a first visit, so the page starts below the screen instead of flashing. */
const introScript = `try{var n=performance.getEntriesByType("navigation")[0];if(!sessionStorage.getItem("${SEEN_KEY}")&&!location.hash&&!(n&&(n.type==="reload"||n.type==="back_forward"))&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var s=document.createElement("style");s.id="${STYLE_ID}";s.textContent="#journey-page{transform:translateY(100dvh)}";document.head.appendChild(s)}}catch(e){}`;

function ProjectBlock({ p }: { p: Project }) {
  return (
    <article className="grid gap-6">
      <ProjectImage src={p.image} alt={p.title} code={p.code} sizes="(min-width: 768px) 46rem, 100vw" className="aspect-[16/10] w-full rounded-2xl bg-black/5" fit="contain" />
      <div className="grid gap-4">
        <p className="text-base text-muted">
          {p.companyLabel} · {p.period}
        </p>
        <h3 className="text-3xl leading-tight tracking-[-0.02em] sm:text-4xl">{p.title}</h3>
        <p className="text-lg leading-relaxed text-ink/75">{p.summary}</p>
        <ul className="grid gap-2 text-lg leading-relaxed">
          {p.did.map((d) => (
            <li key={d} className="grid grid-cols-[1.5rem_1fr]">
              <span aria-hidden className="mt-[0.8em] h-px w-3.5 bg-ink/40" />
              {d}
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-2 pt-1">
          {p.skills.map((s) => (
            <li key={s} className="rounded-full bg-black/[0.05] px-3 py-1 text-sm">
              {s}
            </li>
          ))}
        </ul>
        <Link
          href={`/projects/${p.slug}`}
          className="group inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-ink px-6 text-lg text-inv-ink transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          More details
          <span aria-hidden className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </article>
  );
}

export default function JourneyPrototype() {
  const page = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [showScene, setShowScene] = useState(false);

  // First-visit intro: the whole page rises from the bottom and settles, then the travel scene appears.
  // A reload, a link straight to a section, back/forward and reduced motion skip it and keep the scroll position.
  useLayoutEffect(() => {
    const el = page.current;
    if (!el) return;
    const early = document.getElementById(STYLE_ID);
    // The same rule as the inline script, checked again here: it also covers client-side navigation (where the
    // inline script does not run), and it gives the same answer when React runs this effect twice in development.
    const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const play =
      !sessionStorage.getItem(SEEN_KEY) &&
      !location.hash &&
      n?.type !== "reload" &&
      n?.type !== "back_forward" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      window.scrollY === 0;
    if (!play) {
      early?.remove();
      const t = setTimeout(() => setShowScene(true), 0);
      return () => clearTimeout(t);
    }
    el.style.transform = "translateY(100dvh)";
    early?.remove();
    let cancelled = false;
    const firstImages = Array.from(el.querySelectorAll("img")).slice(0, 2);
    const ready = Promise.all([document.fonts?.ready, ...firstImages.map((img) => img.decode().catch(() => {}))]);
    const wait = new Promise((r) => setTimeout(r, cfg.intro.maxWaitMs));
    Promise.race([ready, wait]).then(() => {
      if (cancelled) return;
      const anim = el.animate([{ transform: "translateY(100dvh)" }, { transform: "translateY(0)" }], {
        duration: cfg.intro.riseMs,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "forwards",
      });
      anim.finished.then(() => {
        if (cancelled) return;
        el.style.transform = "";
        anim.cancel();
        sessionStorage.setItem(SEEN_KEY, "1");
        setShowScene(true);
      });
    });
    return () => {
      cancelled = true;
      el.style.transform = "";
    };
  }, []);

  const go = (id: string) => {
    const el = document.getElementById(id);
    const navH = document.getElementById(NAV_ID)?.getBoundingClientRect().height ?? 0;
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - navH, behavior: "smooth" });
  };

  const onSection = useCallback((i: number) => setActive(i), []);
  const byLeg = (slugs: readonly string[]) => slugs.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      <div
        id="journey-page"
        ref={page}
        className="min-h-dvh bg-[#f7f4ee] text-ink"
        style={{ paddingBottom: `calc(max(${cfg.sceneMinPx}px, ${cfg.sceneHeight}) + 4rem)` }}
      >
        <nav
          id={NAV_ID}
          aria-label="Career"
          className="fixed inset-x-0 top-0 z-40 border-b border-black/5 bg-[#f7f4ee]/85 backdrop-blur"
        >
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-8">
            <Link href="/" className="hidden text-lg tracking-tight sm:block" title="All prototypes">
              {profile.name}
            </Link>
            <ul className="flex items-center gap-1">
              {legs.map((l, i) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => go(l.id)}
                    aria-current={active === i ? "step" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-3.5 text-base transition-colors sm:px-4 ${
                      active === i ? "bg-ink text-inv-ink" : "text-muted hover:bg-black/5 hover:text-ink"
                    }`}
                  >
                    {l.nav}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <main className="mx-auto grid max-w-3xl px-5 pt-16 sm:px-8">
          {legs.slice(0, 3).map((l) => (
            <section key={l.id} id={l.id} className="grid gap-20 border-b border-black/10 py-20 sm:py-28">
              <header className="grid gap-5">
                <p className="text-base text-muted sm:text-lg">{l.meta}</p>
                <h2 className="text-6xl leading-[0.95] tracking-[-0.04em] sm:text-8xl">{l.title}</h2>
                <p className="text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">{l.intro}</p>
              </header>
              {byLeg(l.slugs).map((p) => (
                <ProjectBlock key={p.slug} p={p} />
              ))}
            </section>
          ))}

          <section id="about" className="grid gap-8 py-20 sm:py-28">
            <p className="text-base text-muted sm:text-lg">
              {profile.role} · {profile.experience} · {profile.location}
            </p>
            <h2 className="text-6xl leading-[0.95] tracking-[-0.04em] sm:text-8xl">{profile.name}</h2>
            <div className="grid gap-4">
              <p className="text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">{profile.summary}</p>
              {profile.about.map((line) => (
                <p key={line} className="text-lg leading-relaxed text-ink/75">
                  {line}
                </p>
              ))}
            </div>
            <a
              href={profile.linkedin.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 w-fit items-center rounded-full bg-ink px-6 text-lg text-inv-ink transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Open LinkedIn
            </a>
          </section>
        </main>
      </div>

      <TravelScene sectionIds={sectionIds} navId={NAV_ID} show={showScene} onSection={onSection} />
    </>
  );
}
