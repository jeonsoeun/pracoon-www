"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { projects, type Company } from "@/content/projects";
import { journeyConfig as cfg } from "./config";
import { badgeColor, lineColor, PixelIcon, Stars, StationScreen, SubwayLine } from "./stations";
import { Motto } from "./Motto";
import { NightSky } from "./NightSky";
import { TravelScene } from "./TravelScene";

/** The page lists the newest work first: About, H LAB, NEOPLY, Neowiz, and the projects in each newest first.
 *  The trip runs the other way, from Neowiz at the bottom of the page up to the camp at the top. */
const legs = [
  {
    id: "about",
    meta: "",
    title: "",
    ground: "",
    color: "",
    intro: "",
    slugs: [] as string[],
  },
  {
    id: "hlab",
    meta: "Nov 2022 – now · Abu Dhabi, UAE",
    title: "H LAB",
    /** Section ground: the light end of the travel scene's sky in this stage (desert road, SUV). */
    ground: "#fde9c6",
    color: lineColor["H LAB"],
    intro:
      "The same team, now in Abu Dhabi, where I moved from frontend developer to full-stack engineer in January 2026. After NEOPIN DeFi I built a multichain staking service, a real estate platform, a bulk token sender, a chess tournament platform and now a custody and OTC platform.",
    slugs: ["custody-otc", "ai-chess", "megasender", "dubai-real-estate", "stablez"],
  },
  {
    id: "neoply",
    meta: "Dec 2021 – 2025 · Pangyo, then Abu Dhabi",
    title: "NEOPLY",
    /** coast road by the sea, scooter */
    ground: "#e4f3f2",
    color: lineColor.NEOPLY,
    intro:
      "The team behind the NEOPIN wallet. I joined to build its DeFi service, and kept running it after the team moved to Abu Dhabi as H LAB in November 2022.",
    slugs: ["neopin-defi"],
  },
  {
    id: "neowiz",
    meta: "Apr 2018 – Dec 2021 · Pangyo, Korea",
    title: "Neowiz",
    /** forest, hiking */
    ground: "#e1efdc",
    color: lineColor.Neowiz,
    intro:
      "Joined as an intern in 2018 and spent three and a half years as a frontend developer, building Pmang web pages and blockchain casino games.",
    slugs: ["blockchain-casino", "pmang-aws"],
  },
] as const;

/** The topmost screen of each of the five trip stages, in trip order: walk (university), hike (Neowiz), scooter
 *  (NEOPLY), SUV (H LAB), camp (About). */
const stageIds = ["school", "neowiz", "neoply", "hlab", "about"];
/** Every project in trip order (oldest first), for the station numbers: station 01 is the first job, at the bottom. */
const tripOrder = legs.flatMap((l) => l.slugs as readonly string[]).reverse();
const SEEN_KEY = "journey-intro-seen";
/** The first-visit script adds this style to <head> (not an attribute on a React element, which would break
 *  hydration); the page removes it once it has taken over. */
const STYLE_ID = "journey-intro-style";

/** Runs before the page paints on a first visit, so the page starts below the screen instead of flashing. */
const introScript = `try{var n=performance.getEntriesByType("navigation")[0];if(!sessionStorage.getItem("${SEEN_KEY}")&&!location.hash&&!(n&&(n.type==="reload"||n.type==="back_forward"))&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var s=document.createElement("style");s.id="${STYLE_ID}";s.textContent="#journey-page{opacity:0}";document.head.appendChild(s)}}catch(e){}`;

/** One full screen: clears the travel scene at the bottom, content centred vertically. */
const screen =
  "relative grid min-h-dvh content-center border-t-2 border-[#22203a]/10 pl-10 pr-5 pt-14 sm:pl-20 sm:pr-10 lg:px-28";
/* Side padding leaves a lane for the subway line on the left (phones) or on both sides (desktop). */ const screenBottom =
  {
    paddingBottom: "calc(var(--scene-h) + 2.5rem)",
  };

export default function JourneyPrototype() {
  const page = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const playIntro = useRef<boolean | null>(null);
  const [showTop, setShowTop] = useState(false);
  const [showScene, setShowScene] = useState(false);
  /** True while the first-visit intro plays; the floating button then offers "Skip intro". */
  const [intro, setIntro] = useState(false);
  /** False while the first-visit intro shows "Loading my journey" at the bottom; the motto replaces it after. */
  const [loaded, setLoaded] = useState(false);
  const skip = useRef<() => void>(() => {});

  // First-visit intro: the page opens at the bottom on "Loading my journey". Once loaded, the line turns into the
  // motto, the travel scene appears and the page scrolls itself to the top.
  // A reload, a link straight to a section, back/forward and reduced motion skip it and keep the scroll position.
  useLayoutEffect(() => {
    const el = page.current;
    if (!el) return;
    const early = document.getElementById(STYLE_ID);
    // The same rule as the inline script, checked again here: it also covers client-side navigation (where the
    // inline script does not run). The answer is kept in a ref, because the first run scrolls to the bottom and
    // React runs this effect twice in development; the second run must not read that scroll as the reader's.
    const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    playIntro.current ??=
      !sessionStorage.getItem(SEEN_KEY) &&
      !location.hash &&
      n?.type !== "reload" &&
      n?.type !== "back_forward" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      window.scrollY === 0;
    const play = playIntro.current;
    if (!play) {
      early?.remove();
      const t = setTimeout(() => setShowScene(true), 0);
      return () => clearTimeout(t);
    }
    // The page stays hidden (as the inline script's style had it) until the loading screen has rendered at the
    // bottom; the effect on `intro` below shows it.
    el.style.opacity = "0";
    early?.remove();
    const t0 = setTimeout(() => setIntro(true), 0);
    let cancelled = false;
    let raf = 0;
    const stopAuto = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      setIntro(false);
      for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) window.removeEventListener(ev, stopAuto);
    };
    // Loading ends once the fonts are ready (the travel scene is drawn in code and needs nothing else), but stays up
    // at least minLoadingMs so the line can be read, and never waits for the fonts past maxWaitMs.
    const fonts = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((r) => setTimeout(r, cfg.intro.maxWaitMs)),
    ]);
    const shown = new Promise((r) => setTimeout(r, cfg.intro.minLoadingMs));
    Promise.all([fonts, shown]).then(() => {
      if (cancelled) return;
      // The loading screen turns into the motto, the travel scene appears, and the page scrolls itself to the top,
      // so the trip plays from the university to now and reading starts at the top.
      setLoaded(true);
      sessionStorage.setItem(SEEN_KEY, "1");
      setShowScene(true);
      for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"])
        window.addEventListener(ev, stopAuto, { passive: true });
      setTimeout(() => {
        if (cancelled) return;
        const from = window.scrollY;
        const start = performance.now();
        const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / cfg.intro.autoScrollMs);
          window.scrollTo({ top: from * (1 - ease(t)), behavior: "instant" });
          if (t < 1) raf = requestAnimationFrame(step);
          else stopAuto();
        };
        raf = requestAnimationFrame(step);
      }, cfg.intro.autoScrollDelayMs);
    });
    // "Skip intro": end the intro at once and land at the top, where reading starts.
    skip.current = () => {
      cancelled = true;
      stopAuto();
      el.style.opacity = "";
      sessionStorage.setItem(SEEN_KEY, "1");
      setShowScene(true);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    return () => {
      cancelled = true;
      clearTimeout(t0);
      stopAuto();
      el.style.opacity = "";
    };
  }, []);

  // Show the page once the loading screen has rendered, at the very bottom, where the trip starts.
  useLayoutEffect(() => {
    if (!intro || loaded || !page.current) return;
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    page.current.style.opacity = "";
  }, [intro, loaded]);

  /** Smooth jump to a section; the address bar gets its #id, so the section can be shared or bookmarked. */
  const go = (id: string, e?: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e?.preventDefault();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY,
      behavior: reduce ? "instant" : "smooth",
    });
    history.replaceState(null, "", `#${id}`);
  };

  // "Top" shows once the first screen has scrolled mostly out of view.
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const byLeg = (slugs: readonly string[]) => slugs.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      {/* One floating control above the travel scene: "Skip intro" while the intro plays, then "Top" once the reader
          has left the first screen. On phones it sits inside the scene's strip and "Top" shows only its arrow, so it
          never covers the text column. */}
      {(intro || showTop) && (
        <button
          type="button"
          onClick={() => (intro ? skip.current() : go("about"))}
          aria-label={intro ? "Skip intro" : "Back to top"}
          className={`fixed right-4 bottom-[calc(var(--scene-h)+1rem)] z-40 inline-flex min-h-12 items-center justify-center gap-2.5 border-4 border-[#22203a] bg-[#fffaf0] px-4 font-label max-sm:bottom-2 max-sm:min-h-11 ${intro ? "" : "max-sm:w-11 max-sm:px-0"} text-base text-[#22203a] shadow-[4px_4px_0_0_#22203a] transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#22203a] active:translate-x-1 active:translate-y-1 active:shadow-none sm:right-8`}
        >
          {intro ? (
            "Skip intro"
          ) : (
            <>
              <PixelIcon name="arrow" className="size-4 -rotate-90" />
              <span className="max-sm:sr-only">Top</span>
            </>
          )}
        </button>
      )}
      <div id="journey-page" ref={page} className="min-h-dvh bg-[#fffaf0] text-[#22203a]">
        <main ref={mainRef} className="relative">
          <SubwayLine hostRef={mainRef} />
          <section
            id="about"
            data-dark
            className={`${screen} overflow-hidden border-t-0! bg-[linear-gradient(#2b3262_0%,#4c4970_55%,#a86f6f_85%,#e99a68_100%)] text-[#fffaf0] [--ring:#fffaf0]`}
            style={screenBottom}
          >
            <Stars />
            <div className="relative mx-auto grid w-full max-w-[1600px] gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,1.3fr)] lg:items-center lg:gap-16">
              <div className="grid gap-8">
                <p className="flex flex-wrap gap-x-2 font-label text-sm text-[#fffaf0]/85 sm:text-base">
                  {[profile.role, profile.experience, profile.location].map((t, i) => (
                    <span key={t} className="whitespace-nowrap">
                      {i > 0 && <span aria-hidden>· </span>}
                      {t}
                    </span>
                  ))}
                </p>
                <h2 className="font-display text-[clamp(2.75rem,10vw,9rem)] leading-[0.9] [text-shadow:0.05em_0.05em_0_#22203a]">
                  {profile.name}
                </h2>
                <div className="grid max-w-5xl gap-4">
                  <p className="text-xl leading-snug sm:text-3xl sm:leading-snug">{profile.summary}</p>
                  {profile.about.map((line) => (
                    <p
                      key={line}
                      className="text-base leading-relaxed text-[#fffaf0] [text-shadow:0_1px_2px_rgb(34_32_58/0.6)] sm:text-xl"
                    >
                      {line}
                    </p>
                  ))}
                </div>
                <a
                  href={profile.linkedin.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex min-h-12 w-fit items-center gap-3 border-4 border-[#fffaf0] bg-[#fffaf0] px-5 font-label text-base text-[#22203a] shadow-[4px_4px_0_0_#22203a] transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#22203a] active:translate-x-1 active:translate-y-1 active:shadow-none"
                >
                  Open LinkedIn
                  <PixelIcon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
              <NightSky onGo={go} />
            </div>
          </section>
          {legs.slice(1).map((l) => (
            <section key={l.id} id={l.id} style={{ background: l.ground }}>
              {/* On phones a company's header is only as tall as its text, instead of a full screen with empty space. */}
              <header className={`${screen} max-sm:min-h-0`} style={screenBottom}>
                <div className="mx-auto grid w-full max-w-[1600px] gap-6">
                  <p className="font-label text-sm text-[#22203a]/70 sm:text-base">{l.meta}</p>
                  <h2
                    className="font-display text-[clamp(3rem,13vw,12rem)] leading-[0.9]"
                    style={{ textShadow: `0.05em 0.05em 0 ${l.color}` }}
                  >
                    {l.title}
                  </h2>
                  <p className="max-w-5xl text-lg leading-snug sm:text-3xl sm:leading-snug">{l.intro}</p>
                  <ol className="flex flex-wrap gap-2 pt-4">
                    {byLeg(l.slugs).map((p) => (
                      <li key={p.slug}>
                        <a
                          href={`#project-${p.slug}`}
                          onClick={(e) => go(`project-${p.slug}`, e)}
                          className="inline-flex min-h-11 items-center gap-2.5 border-4 text-left border-[#22203a] bg-[#fffaf0] px-3.5 text-sm shadow-[4px_4px_0_0_#22203a] sm:text-base transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#22203a] active:translate-x-1 active:translate-y-1 active:shadow-none"
                        >
                          <span
                            className="shrink-0 px-1.5 font-label text-xs whitespace-nowrap sm:text-sm text-white tabular-nums"
                            style={{
                              background: badgeColor[l.title as Company],
                            }}
                          >
                            {p.period}
                          </span>
                          {p.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </header>
              {byLeg(l.slugs).map((p) => (
                <StationScreen
                  key={p.slug}
                  p={p}
                  n={tripOrder.indexOf(p.slug) + 1}
                  screen={screen}
                  screenBottom={screenBottom}
                />
              ))}
            </section>
          ))}

          <section id="school" className={`${screen} bg-[#eef7e6]`} style={screenBottom}>
            <div className="mx-auto grid w-full max-w-[1600px] items-center gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
              <div className="grid gap-6">
                <p className="font-label text-sm text-[#22203a]/75 sm:text-base">
                  Where the trip starts · {profile.education.period}
                </p>
                <h2 className="font-display text-[clamp(2.25rem,8vw,6rem)] leading-[0.95]">{profile.education.school}</h2>
                <p className="max-w-3xl text-lg leading-snug sm:text-3xl sm:leading-snug">
                  {profile.education.degree}
                </p>
                <a
                  href={profile.linkedin.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex min-h-12 w-fit items-center gap-3 border-4 border-[#22203a] bg-[#22203a] px-5 font-label text-base text-[#fffaf0] shadow-[4px_4px_0_0_#9b3d4a] transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#9b3d4a] active:translate-x-1 active:translate-y-1 active:shadow-none"
                >
                  Open LinkedIn
                  <PixelIcon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
              <Image
                src="/logos/konkuk.png"
                alt=""
                width={360}
                height={360}
                className="hidden w-[min(100%,20rem)] justify-self-center opacity-90 lg:block"
              />
            </div>
          </section>

          <section id="start" className={`${screen} bg-[#eef7e6]`} style={screenBottom}>
            <Motto loading={intro && !loaded} fillMs={cfg.intro.minLoadingMs} />
          </section>
        </main>
      </div>

      <TravelScene stageIds={stageIds} show={showScene} />
    </>
  );
}
