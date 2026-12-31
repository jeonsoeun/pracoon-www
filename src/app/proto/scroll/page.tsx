"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "@/components/Icon";
import { ProjectImage } from "@/components/ProjectImage";
import { profile } from "@/content/profile";
import { projects, type Project } from "@/content/projects";
import { MoveLine, NameSwap } from "./moments";

/* Newest first. Company changes sit between projects, read backwards in time. */
const p = (slug: string) => projects.find((x) => x.slug === slug)!;

type Chapter =
  | { kind: "now"; id: string }
  | { kind: "neoply"; id: string }
  | { kind: "switch"; id: string }
  | { kind: "project"; id: string; project: Project };

const projectOrder = [
  "custody-otc",
  "ai-chess",
  "megasender",
  "dubai-real-estate",
  "stablez",
  "neopin-defi",
  "blockchain-casino",
  "pmang-aws",
];
const proj = (slug: string): Chapter => ({ kind: "project", id: slug, project: p(slug) });

const story: Chapter[] = [
  { kind: "now", id: "hlab" },
  proj("custody-otc"),
  proj("ai-chess"),
  proj("megasender"),
  proj("dubai-real-estate"),
  proj("stablez"),
  { kind: "neoply", id: "neoply" },
  proj("neopin-defi"),
  { kind: "switch", id: "switch-neoply" },
  proj("blockchain-casino"),
  proj("pmang-aws"),
];

/** Right rail, grouped by company so every change of company is visible. */
const railGroups = [
  { title: "H LAB", sub: "Abu Dhabi", id: "hlab", items: ["custody-otc", "ai-chess", "megasender", "dubai-real-estate", "stablez"] },
  { title: "NEOPLY", sub: "Pangyo", id: "neoply", items: ["neopin-defi"] },
  { title: "Neowiz", sub: "Pangyo", id: "switch-neoply", items: ["blockchain-casino", "pmang-aws"] },
  { title: "Education", sub: "", id: "education", items: [] },
];
const darkChapters = new Set<string>([...projectOrder, "education"]);
/** Short names for the rail and the phone menu, so no title is cut off. */
const short: Record<string, string> = {
  "custody-otc": "Custody & OTC",
  "ai-chess": "AI chess",
  megasender: "MegaSender",
  "dubai-real-estate": "Dubai real estate",
  stablez: "Stablez",
  "neopin-defi": "NEOPIN DeFi",
  "pmang-aws": "Pmang web",
  "blockchain-casino": "Casino games",
};

const ease = [0.22, 1, 0.36, 1] as const;
/** Fades all four edges of a project picture to transparent (two masks, intersected). */
const fadeMask =
  "linear-gradient(to bottom, transparent 0%, rgb(0 0 0 / 0.35) 10%, #000 28%, #000 72%, rgb(0 0 0 / 0.35) 90%, transparent 100%), linear-gradient(to right, transparent 0%, rgb(0 0 0 / 0.35) 10%, #000 28%, #000 72%, rgb(0 0 0 / 0.35) 90%, transparent 100%)";
/** Per-project framing of the background picture: zoom (1 = fit whole), the point the zoom grows from, a sideways
 *  shift, and how strong the darkening over it is (1 = full). Projects not listed are shown whole and centred. */
const framing: Record<string, { scale?: number; origin?: string; x?: string; shade?: number }> = {
  "custody-otc": { scale: 1.5, origin: "top left" },
  "ai-chess": { scale: 0.7 },
  megasender: { scale: 0.7 },
  "dubai-real-estate": { scale: 0.85, x: "5%", shade: 0.7 },
  stablez: { scale: 1.2, x: "18%" },
  "neopin-defi": { x: "8%", shade: 0.7 },
  "pmang-aws": { scale: 0.85 },
  "blockchain-casino": { scale: 0.75, x: "-5%" },
};
const enter = {
  initial: { y: 24 },
  whileInView: { y: 0 },
  viewport: { amount: 0.4, once: true },
  transition: { duration: 0.6, ease },
} as const;

const sectionPad = "px-5 py-20 sm:px-12 md:pr-60 lg:px-20 lg:pr-[20rem]";

/* Soft light per company, laid over the picture so each company keeps its own colour. */
const glow: Record<Project["company"], string> = {
  "H LAB": "rgb(226 196 140 / 0.3)",
  NEOPLY: "rgb(120 200 255 / 0.34)",
  Neowiz: "rgb(140 166 214 / 0.3)",
};

const stagger = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};
const rise = {
  hidden: { y: 28 },
  shown: { y: 0, transition: { duration: 0.7, ease } },
};

/**
 * One project per screen. The picture fills the whole screen behind the text; a dark
 * gradient covers the text side (left on desktop, bottom on mobile) so the text always
 * reads, and the picture stays clear on the other side.
 */
/** A company or school mark set large behind its screen, on the right like the project pictures. */
function BgMark({ src, width, height, className = "" }: { src: string; width: number; height: number; className?: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 flex items-end justify-end p-6 pb-24 [&>img]:max-w-[45%] xl:items-center xl:justify-center xl:pr-[19rem] xl:pl-[54%] xl:pb-6 xl:[&>img]:max-w-full"
    >
      <Image src={src} alt="" width={width} height={height} className={`h-auto max-h-[62vh] w-auto max-w-full ${className}`} />
    </div>
  );
}

/** Background pictures that take turns: each shows for 4 s, then cross-fades (1.2 s) into the next. All sit in one
 *  grid cell, so they share the same centre and the box never jumps between sizes. Under reduced motion the first
 *  one stays. */
function CyclingPictures({ srcs, style }: { srcs: string[]; style: React.CSSProperties }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % srcs.length), 4000);
    return () => clearInterval(t);
  }, [srcs.length]);
  return (
    <div className="grid h-full w-full grid-cols-1 grid-rows-1 place-items-center">
      {srcs.map((src, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt=""
          className="col-start-1 row-start-1 h-auto max-h-[80%] w-auto max-w-full transition-opacity duration-[1200ms] ease-in-out"
          style={{ ...style, opacity: k === i ? 1 : 0 }}
        />
      ))}
    </div>
  );
}

function ProjectSection({ project }: { project: Project }) {
  return (
    <section
      id={project.slug}
      className="relative isolate grid min-h-dvh snap-start overflow-hidden bg-ink text-inv-ink"
    >
      {/* Background picture, shown whole: it is scaled down to fit (never cropped) and centred in the right 64% of
          the screen; the side menu may sit over its right part. All four edges fade to transparent (CSS mask on the
          image), so it reads as a backdrop with no visible edge. Settles from a slight zoom. */}
      <motion.div
        aria-hidden
        className="absolute inset-y-0 right-0 left-[36%] -z-10 hidden items-center justify-center lg:flex"
        initial={{ scale: 1.08 }}
        whileInView={{ scale: 1 }}
        viewport={{ amount: 0.3 }}
        transition={{ duration: 1.8, ease }}
      >
        {project.images ? (
          <CyclingPictures
            srcs={project.images}
            style={{
              maskImage: fadeMask,
              maskComposite: "intersect",
              transform: `translateX(${framing[project.slug]?.x ?? "0%"}) scale(${framing[project.slug]?.scale ?? 1})`,
              transformOrigin: framing[project.slug]?.origin ?? "center",
            }}
          />
        ) : project.image ? (
          // A plain <img> keeps the picture's own proportions, so the fade mask follows the picture's real edges.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.image}
            alt=""
            className="h-auto max-h-[80%] w-auto max-w-full"
            style={{
              maskImage: fadeMask,
              maskComposite: "intersect",
              transform: `translateX(${framing[project.slug]?.x ?? "0%"}) scale(${framing[project.slug]?.scale ?? 1})`,
              transformOrigin: framing[project.slug]?.origin ?? "center",
            }}
          />
        ) : (
          <div className="w-[85%]" style={{ maskImage: fadeMask, maskComposite: "intersect" }}>
            <ProjectImage alt="" code="" tone="dark" className="aspect-[16/10] w-full" />
          </div>
        )}
      </motion.div>
      {/* Darkening, so the picture stays a backdrop. Phone: from the bottom up. Desktop: black under the text,
          easing out slowly but never fully clear. */}
      <div
        aria-hidden
        style={{ opacity: framing[project.slug]?.shade ?? 1 }}
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--color-ink)_0%,rgb(10_10_10/0.92)_35%,rgb(10_10_10/0.8)_60%,rgb(10_10_10/0.62)_100%)] lg:bg-[linear-gradient(to_right,var(--color-ink)_0%,var(--color-ink)_30%,rgb(10_10_10/0.88)_44%,rgb(10_10_10/0.6)_56%,rgb(10_10_10/0.2)_70%,rgb(10_10_10/0.08)_100%)]"
      />
      {/* A dark strip under the right-side menu, so its labels read over a bright picture */}
      <div
        aria-hidden
        className="absolute inset-y-0 right-0 -z-10 hidden w-[17rem] bg-[linear-gradient(to_left,rgb(10_10_10/0.85)_0%,rgb(10_10_10/0.6)_55%,transparent_100%)] md:block lg:w-[20rem]"
      />
      {/* Top and bottom fades, so a picture never ends in a hard line where two screens meet */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--color-ink)_0%,transparent_18%,transparent_82%,var(--color-ink)_100%)]"
      />
      {/* Company glow circle */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: `radial-gradient(40% 60% at 80% 50%, ${glow[project.company]}, transparent 70%)` }}
      />

      <div className={`grid items-center ${sectionPad}`}>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="shown"
          viewport={{ amount: 0.35, once: true }}
          className="grid max-w-2xl content-center gap-6 self-center lg:w-[calc(66.667vw-5rem)] lg:max-w-none"
        >
          <motion.p variants={rise} className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base">
            <span className="font-medium text-accent-soft">{project.companyLabel}</span>
            <span className="text-inv-muted">{project.period}</span>
          </motion.p>
          <motion.h2
            variants={rise}
            className="text-5xl leading-[1.02] tracking-[-0.035em] text-balance sm:text-6xl lg:text-7xl"
          >
            {project.title}
          </motion.h2>
          {(project.images?.[0] ?? project.image) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.images?.[0] ?? project.image}
              alt=""
              className="aspect-[16/10] w-full object-cover object-top lg:hidden"
              style={{ maskImage: "linear-gradient(to bottom, #000 70%, transparent)" }}
            />
          )}
          <motion.p variants={rise} className="text-xl leading-relaxed text-inv-ink/80 sm:text-2xl sm:leading-relaxed">
            {project.summary}
          </motion.p>
          <motion.ul variants={rise} className="grid gap-2.5 text-lg">
            {project.did.map((d) => (
              <li key={d} className="grid grid-cols-[1.5rem_1fr]">
                <span aria-hidden className="mt-[0.8em] h-px w-3.5 bg-accent-soft" />
                {d}
              </li>
            ))}
          </motion.ul>
          <motion.ul variants={rise} className="flex flex-wrap gap-2">
            {project.skills.map((sk) => (
              <li key={sk} className="rounded-full bg-white/10 px-3 py-1 text-base text-inv-ink/85 ring-1 ring-white/10 max-sm:[&:nth-child(n+6)]:hidden">
                {sk}
              </li>
            ))}
          </motion.ul>
          <motion.div variants={rise}>
            <Link
              href={`/projects/${project.slug}`}
              className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-inv-ink px-6 text-lg font-medium text-ink transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              More details
              <Icon name="arrowRight" className="size-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default function ScrollPrototype() {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("intro");
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    root.focus({ preventScroll: true });
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = e.target.id;
          setActive(id);
          setSeen((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
        }
      },
      { root, rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    root.querySelectorAll("section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const menuBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const opener = menuBtn.current;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus({ preventScroll: true });
    };
  }, [menuOpen]);

  const go = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const showNav = active !== "intro";
  const dark = darkChapters.has(active);
  const activeGroup = railGroups.find((g) => g.id === active || (g.items as string[]).includes(active))?.id;

  return (
    <div ref={scroller} tabIndex={-1} className="relative h-dvh snap-y outline-none snap-proximity overflow-y-auto scroll-smooth md:snap-mandatory">
      {/* Intro */}
      <section
        id="intro"
        className="relative isolate grid min-h-dvh snap-start content-center gap-14 overflow-hidden px-5 py-20 sm:px-12 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:items-end lg:px-20"
      >
        {/* The three company colours, blurred behind the career list */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden xl:block">
          <div className="absolute top-[12%] right-[6%] size-[26rem] rounded-full blur-3xl" style={{ background: glow["H LAB"] }} />
          <div className="absolute top-[38%] right-[18%] size-[22rem] rounded-full blur-3xl" style={{ background: glow.NEOPLY }} />
          <div className="absolute right-[2%] bottom-[8%] size-[24rem] rounded-full blur-3xl" style={{ background: glow.Neowiz }} />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease }}
          className="grid gap-8"
        >
          <p className="text-lg font-medium text-accent sm:text-xl">
            {profile.role} · {profile.experience} · {profile.location}
          </p>
          <h1 className="text-[clamp(3.75rem,11vw,9.5rem)] leading-[0.9] tracking-[-0.045em]">{profile.name}</h1>
          <div className="grid gap-3">
            <p className="text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">{profile.summary}</p>
            {profile.about.map((line) => (
              <p key={line} className="text-lg leading-relaxed text-muted max-sm:hidden">
                {line}
              </p>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={profile.linkedin.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center rounded-full bg-ink px-6 text-lg text-inv-ink transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Open LinkedIn
            </a>
            <button
              type="button"
              onClick={() => go(story[0].id)}
              className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-lg text-ink ring-1 ring-line transition-colors hover:bg-surface"
            >
              Latest work <Icon name="arrowRight" className="size-5 rotate-90" />
            </button>
          </div>
        </motion.div>
        {/* Career at a glance: each company jumps to its chapter */}
        <motion.nav
          aria-label="Career"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
          className="grid content-end"
        >
          <p className="pb-3 text-base text-muted">Career</p>
          {[
            { id: "hlab", name: "H LAB", place: "Abu Dhabi", years: "2022 – now", count: "5 projects" },
            { id: "neoply", name: "NEOPLY", place: "Pangyo", years: "2021 – 2022", count: "NEOPIN DeFi" },
            { id: "switch-neoply", name: "Neowiz", place: "Pangyo", years: "2018 – 2021", count: "2 projects" },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => go(c.id)}
              className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-t border-ink/15 py-4 text-left transition-colors hover:border-ink/40"
            >
              <span className="text-2xl tracking-tight">{c.name}</span>
              <span className="text-base text-muted tabular-nums">{c.years}</span>
              <span className="text-base text-muted">
                {c.place} · {c.count}
              </span>
              <Icon name="arrowRight" className="size-5 justify-self-end transition-transform group-hover:translate-x-1" />
            </button>
          ))}
        </motion.nav>
      </section>

      {story.map((c) => {
        const played = seen.has(c.id);

        if (c.kind === "now")
          return (
            <section key={c.id} id={c.id} className={`relative isolate grid min-h-dvh snap-start content-center gap-10 overflow-hidden bg-surface ${sectionPad}`}>
              <BgMark src="/logos/hlab.svg" width={438} height={103} className="w-full opacity-10 xl:opacity-20" />
              <motion.div {...enter} className="grid gap-6">
                <p className="text-lg text-muted">Nov 2022 – now · Abu Dhabi, UAE</p>
                <h2 className="text-[clamp(4rem,12vw,10rem)] leading-[0.9] tracking-[-0.05em]">H LAB</h2>
                <p className="max-w-2xl text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">
                  The same team as NEOPLY, now based in Abu Dhabi, where I moved from frontend developer to full-stack
                  engineer in January 2026. I kept NEOPIN DeFi going here, then built a multichain staking service, a
                  real estate platform, a bulk token sender, a chess tournament platform and now a custody and OTC
                  platform.
                </p>
              </motion.div>
            </section>
          );

        if (c.kind === "neoply")
          return (
            <section key={c.id} id={c.id} className={`relative isolate grid min-h-dvh snap-start content-center gap-10 overflow-hidden bg-surface ${sectionPad}`}>
              <motion.div {...enter} className="grid gap-6">
                <MoveLine from="NEOPLY" to="H LAB" note="Nov 2022 · Same team, moved from Pangyo to Abu Dhabi" />
                <p className="text-lg text-muted">Dec 2021 – Nov 2022 · Pangyo, Korea</p>
                <h2 className="text-[clamp(4rem,12vw,10rem)] leading-[0.9] tracking-[-0.05em]">NEOPLY</h2>
                <p className="max-w-2xl text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">
                  The team behind the NEOPIN wallet. I joined to build its DeFi service and kept running it after the
                  team moved to Abu Dhabi as H LAB.
                </p>
              </motion.div>
            </section>
          );

        if (c.kind === "switch")
          return (
            <section key={c.id} id={c.id} className={`relative isolate grid min-h-dvh snap-start content-center gap-10 overflow-hidden bg-surface ${sectionPad}`}>
              {/* The mark fades in once the name has turned from NEOPLY into Neowiz. */}
              <motion.div
                aria-hidden
                className="absolute inset-0 -z-10"
                initial={false}
                animate={played ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.06 }}
                transition={{ duration: 1, ease, delay: 0.6 }}
              >
                <BgMark src="/logos/neowiz-mark.svg" width={168} height={168} className="h-[60vh]! object-contain opacity-10" />
              </motion.div>
              <div className="grid gap-6">
                <p className="text-lg text-muted">Apr 2018 – Dec 2021 · Pangyo, Korea</p>
                <h2 className="text-[clamp(4rem,12vw,10rem)] leading-[0.9] tracking-[-0.05em]">
                  <span className="sr-only">Before NEOPLY: </span>
                  <NameSwap from="NEOPLY" to="Neowiz" play={played} />
                </h2>
                <motion.p {...enter} className="max-w-2xl text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">
                  Joined as an intern in 2018 and spent three and a half years as a frontend developer, building
                  Pmang web pages and blockchain casino games.
                </motion.p>
              </div>
            </section>
          );

        return <ProjectSection key={c.id} project={c.project} />;
      })}

      {/* Education */}
      <section id="education" className={`relative isolate grid min-h-dvh snap-start content-center overflow-hidden bg-ink text-inv-ink ${sectionPad}`}>
        <BgMark src="/logos/konkuk.png" width={1000} height={1000} className="opacity-15 xl:opacity-30" />
        <motion.div {...enter} className="grid gap-6">
          <p className="text-lg text-inv-muted">Education</p>
          <h2 className="text-5xl tracking-[-0.035em] sm:text-7xl">{profile.education.school}</h2>
          <p className="text-2xl text-inv-muted">
            {profile.education.degree} · {profile.education.period}
          </p>
          <a
            href={profile.linkedin.href}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex min-h-12 w-fit items-center rounded-full bg-inv-ink px-6 text-lg text-ink transition-transform hover:-translate-y-0.5"
          >
            Open LinkedIn
          </a>
        </motion.div>
      </section>

      {/* Right rail, desktop: grouped by company */}
      <AnimatePresence>
        {showNav && (
          <motion.nav
            aria-label="Chapters"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            className={`fixed top-1/2 right-4 z-40 hidden w-52 -translate-y-1/2 rounded-2xl p-3 transition-colors md:block lg:right-7 lg:w-60 ${
              dark ? "text-inv-ink/75 [text-shadow:0_1px_10px_rgb(0_0_0/0.9)]" : "text-muted"
            }`}
          >
            <ol className="grid grid-cols-1 gap-4">
              {railGroups.map((g) => {
                const groupOn = activeGroup === g.id;
                return (
                  <li key={g.id} className="grid min-w-0 grid-cols-1 gap-0.5">
                    <button
                      type="button"
                      onClick={() => go(g.id)}
                      aria-current={active === g.id ? "true" : undefined}
                      className={`flex min-h-8 min-w-0 items-baseline justify-end gap-2 text-right transition-colors hover:text-accent ${
                        groupOn ? (dark ? "text-inv-ink" : "text-ink") : ""
                      }`}
                    >
                      <span className="text-base font-medium">{g.title}</span>
                      {g.sub && <span className="text-sm">{g.sub}</span>}
                    </button>
                    {g.items.map((slug) => {
                      const on = slug === active;
                      return (
                        <button
                          key={slug}
                          type="button"
                          onClick={() => go(slug)}
                          aria-current={on ? "true" : undefined}
                          className={`group flex min-h-8 min-w-0 items-center justify-end gap-3 text-right text-base transition-colors hover:text-accent ${
                            on ? (dark ? "text-inv-ink" : "text-ink") : ""
                          }`}
                        >
                          <span className="whitespace-nowrap">{short[slug]}</span>
                          <span
                            aria-hidden
                            className={`h-px shrink-0 bg-current transition-all ${on ? "w-8" : "w-3 group-hover:w-5"}`}
                          />
                        </button>
                      );
                    })}
                  </li>
                );
              })}
            </ol>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Menu button, mobile */}
      <AnimatePresence>
        {showNav && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            ref={menuBtn}
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-controls="chapter-menu"
            className={`fixed top-4 right-4 z-40 inline-flex min-h-11 items-center rounded-full px-5 text-base shadow-lg md:hidden ${
              dark ? "bg-inv-ink text-ink" : "bg-ink text-inv-ink"
            }`}
          >
            Menu
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="chapter-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Chapters"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] grid content-start gap-6 overflow-y-auto bg-ink px-5 pt-4 pb-24 text-inv-ink md:hidden"
          >
            <div className="flex justify-end">
              <button
                ref={closeBtn}
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-11 items-center rounded-full px-5 text-base ring-1 ring-inv-muted/40"
              >
                Close
              </button>
            </div>
            <ol className="grid gap-6">
              {railGroups.map((g, i) => (
                <motion.li
                  key={g.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="grid"
                >
                  <button type="button" onClick={() => go(g.id)} className="flex min-h-11 items-baseline gap-2 text-left">
                    <span className="text-sm text-inv-muted">{g.title}</span>
                    {g.sub && <span className="text-sm text-inv-muted/70">{g.sub}</span>}
                  </button>
                  {g.items.map((slug) => (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => go(slug)}
                      className={`min-h-12 border-b border-inv-surface py-2 text-left text-xl tracking-tight ${
                        slug === active ? "text-accent-soft" : ""
                      }`}
                    >
                      {short[slug]}
                    </button>
                  ))}
                </motion.li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
