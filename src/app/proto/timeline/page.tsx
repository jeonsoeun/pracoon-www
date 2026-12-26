"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ProjectImage } from "@/components/ProjectImage";
import { profile } from "@/content/profile";
import { projects, type Company } from "@/content/projects";

const FROM = 2018;
const TO = 2027;
const NOW = 2026.96;
const years = Array.from({ length: TO - FROM }, (_, i) => FROM + i);
const pct = (y: number) => `${((y - FROM) / (TO - FROM)) * 100}%`;

const companyTone: Record<Company, string> = {
  "H LAB": "bg-accent",
  NEOPLY: "bg-[#5c8f6b]",
  Neowiz: "bg-ink",
};

export default function TimelinePrototype() {
  const [activeSlug, setActiveSlug] = useState(projects[0].slug);
  const active = projects.find((p) => p.slug === activeSlug) ?? projects[0];

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActiveSlug(e.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    document.querySelectorAll("article[data-project]").forEach((a) => io.observe(a));
    return () => io.disconnect();
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-5 pb-32 sm:px-8">
      {/* Intro */}
      <header className="grid gap-6 pt-20 pb-16 sm:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-5"
        >
          <p className="text-sm font-medium text-accent">
            {profile.role} · {profile.experience} · since {profile.careerStart}
          </p>
          <h1 className="text-[clamp(3rem,9vw,7.5rem)] leading-[0.92] tracking-[-0.045em]">{profile.name}</h1>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="max-w-lg text-muted">{profile.summary}</p>
            <a
              href={profile.linkedin.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-inv-ink transition-transform hover:-translate-y-0.5"
            >
              Open LinkedIn
            </a>
          </div>
        </motion.div>
      </header>

      {/* Year chart */}
      <section aria-labelledby="chart-title" className="grid gap-5 rounded-2xl bg-surface p-4 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="chart-title" className="text-xl tracking-tight">
            {FROM} to now
          </h2>
          <ul className="flex flex-wrap gap-4 text-sm text-muted">
            {(Object.keys(companyTone) as Company[]).map((c) => (
              <li key={c} className="flex items-center gap-2">
                <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${companyTone[c]}`} />
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          {/* year grid */}
          <div aria-hidden className="absolute inset-0">
            {years.map((y) => (
              <span key={y} className="absolute top-0 bottom-0 border-l border-line" style={{ left: pct(y) }}>
                <span className="absolute -top-0.5 left-1.5 font-mono text-[11px] text-muted">
                  {y % 2 === 0 || y === TO - 1 ? `'${String(y).slice(2)}` : ""}
                </span>
              </span>
            ))}
          </div>
          <ol className="relative grid gap-1.5 pt-6">
            {[...projects].reverse().map((p) => (
              <li key={p.slug} className="relative h-9">
                <a
                  href={`#${p.slug}`}
                  aria-label={`${p.title}, ${p.period}`}
                  className={`group absolute inset-y-0 flex items-center rounded-md px-2 transition-[filter,transform] hover:-translate-y-px ${
                    companyTone[p.company]
                  } ${p.slug === activeSlug ? "ring-2 ring-ink ring-offset-2 ring-offset-surface" : ""}`}
                  style={{ left: pct(p.start), width: `calc(${pct((p.end ?? NOW) - p.start + FROM)})` }}
                >
                  <span
                    className={`pointer-events-none absolute whitespace-nowrap text-xs text-ink sm:text-sm ${
                      p.start > 2022 ? "right-full mr-2" : "left-full ml-2"
                    }`}
                  >
                    {p.title}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Projects in order, year follows */}
      <div className="grid gap-10 pt-20 md:grid-cols-[12rem_1fr] md:gap-16">
        <div className="hidden md:block">
          <div className="sticky top-24 grid gap-2">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={Math.floor(active.start)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35 }}
                className="font-mono text-6xl tracking-tight tabular-nums"
              >
                {Math.floor(active.start)}
              </motion.p>
            </AnimatePresence>
            <p className="text-sm text-muted">{active.companyLabel}</p>
          </div>
        </div>

        <ol className="grid gap-6 border-l border-line">
          {projects.map((p) => (
            <li key={p.slug} className="relative pl-6 sm:pl-10">
              <span
                aria-hidden
                className={`absolute top-8 -left-[5px] h-2.5 w-2.5 rounded-full ring-4 ring-bg transition-colors ${
                  p.slug === activeSlug ? "bg-accent" : "bg-line"
                }`}
              />
              <article id={p.slug} data-project className="grid scroll-mt-24 gap-6 py-4 lg:grid-cols-[1fr_16rem]">
                <div className="grid content-start gap-4">
                  <p className="flex flex-wrap gap-x-3 text-sm">
                    <span className="font-medium text-accent">{p.companyLabel}</span>
                    <span className="text-muted">
                      {p.period} · {p.status}
                    </span>
                  </p>
                  <h2 className="text-3xl leading-tight tracking-[-0.03em]">{p.title}</h2>
                  <p className="text-muted">{p.summary}</p>
                  <ul className="grid gap-1.5">
                    {p.did.map((d) => (
                      <li key={d} className="grid grid-cols-[1.25rem_1fr]">
                        <span aria-hidden className="mt-[0.75em] h-px w-3 bg-accent" />
                        {d}
                      </li>
                    ))}
                  </ul>
                  <ul className="flex flex-wrap gap-2">
                    {p.skills.slice(0, 6).map((s) => (
                      <li key={s} className="rounded-full border border-line px-3 py-0.5 text-sm">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/projects/${p.slug}`}
                    className="group inline-flex min-h-11 w-fit items-center gap-2 border-b border-ink font-medium"
                  >
                    More details
                    <span aria-hidden className="transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </div>
                <Link href={`/projects/${p.slug}`} tabIndex={-1} className="group block overflow-hidden rounded-xl">
                  <ProjectImage
                    src={p.image}
                    alt={p.title}
                    code={p.code}
                    sizes="(min-width: 1024px) 16rem, 100vw"
                    className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.025]"
                  />
                </Link>
              </article>
            </li>
          ))}
        </ol>
      </div>

      <footer className="mt-24 grid gap-2 border-t border-line pt-10">
        <h2 className="text-sm text-muted">Education</h2>
        <p className="text-2xl tracking-tight">
          {profile.education.school}
          <span className="text-muted">
            {" "}
            · {profile.education.degree} · {profile.education.period}
          </span>
        </p>
      </footer>
    </main>
  );
}
