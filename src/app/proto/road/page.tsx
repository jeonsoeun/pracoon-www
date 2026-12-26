"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ProjectImage } from "@/components/ProjectImage";
import { profile } from "@/content/profile";
import { projects, type Project } from "@/content/projects";
import { RoadWorld } from "./RoadWorld";

const ease = [0.22, 1, 0.36, 1] as const;

function Panel({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  return (
    <motion.aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="panel-title"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.35, ease }}
      className="fixed inset-x-3 bottom-20 z-50 max-h-[70dvh] overflow-y-auto rounded-2xl bg-[#121317] p-6 text-inv-ink shadow-2xl ring-1 shadow-black ring-white/10 sm:p-8 md:inset-x-auto md:top-6 md:right-6 md:bottom-6 md:max-h-none md:w-[28rem]"
    >
      <div className="grid gap-5">
        <div className="flex items-start justify-between gap-4">
          <p className="text-base font-medium text-inv-muted">
            {project.companyLabel} · {project.period}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="-mt-2 -mr-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-inv-muted transition-colors hover:bg-white/10 hover:text-inv-ink"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <h2
          id="panel-title"
          className="text-3xl leading-tight tracking-[-0.03em] sm:text-4xl"
        >
          {project.title}
        </h2>
        <ProjectImage
          src={project.image}
          alt={project.title}
          code={project.code}
          tone="dark"
          sizes="28rem"
          fit="contain"
          className="aspect-[16/10] w-full rounded-xl bg-white/5"
        />
        <p className="text-lg leading-relaxed text-inv-muted">{project.summary}</p>
        <ul className="grid gap-2 text-lg">
          {project.did.map((d) => (
            <li key={d} className="grid grid-cols-[1.5rem_1fr]">
              <span aria-hidden className="mt-[0.8em] h-px w-3.5 bg-white/40" />
              {d}
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-2">
          {project.skills.map((s) => (
            <li
              key={s}
              className="rounded-full border border-white/15 px-3 py-1 text-sm"
            >
              {s}
            </li>
          ))}
        </ul>
        <Link
          href={`/projects/${project.slug}`}
          className="group inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-inv-ink px-6 text-lg text-ink transition-transform hover:-translate-y-0.5"
        >
          More details
          <span
            aria-hidden
            className="transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </Link>
      </div>
    </motion.aside>
  );
}

export default function RoadPrototype() {
  const [selected, setSelected] = useState<Project | null>(null);
  const [view, setView] = useState<"map" | "list">("map");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <main
      className="min-h-dvh bg-ink pb-32 text-inv-ink"
      style={{
        backgroundImage:
          "radial-gradient(70rem 40rem at 60% 70%, rgb(120 160 255 / 0.07), transparent 70%), radial-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px)",
        backgroundSize: "auto, 22px 22px",
      }}
    >
      {/* Intro */}
      <header className="mx-auto grid max-w-6xl gap-6 px-5 pt-16 pb-6 sm:px-8 sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className="grid gap-5"
        >
          <p className="text-lg font-medium text-inv-muted">
            {profile.role} · {profile.experience} · {profile.location}
          </p>
          <h1 className="text-[clamp(3.25rem,9vw,7.5rem)] leading-[0.92] tracking-[-0.045em]">
            {profile.name}
          </h1>
          <p className="max-w-3xl text-xl leading-relaxed">{profile.summary}</p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={profile.linkedin.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center rounded-full bg-inv-ink px-6 text-lg text-ink transition-transform hover:-translate-y-0.5"
            >
              Open LinkedIn
            </a>
          </div>
        </motion.div>
      </header>

      {/* HUD */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 pt-6 sm:px-8">
        <p className="text-lg">
          {view === "map"
            ? "Pick a stop on the road. Each one is a project, from 2018 to now."
            : "All projects, newest first."}
          {view === "map" && (
            <span className="block text-base text-inv-muted md:hidden">
              Swipe the map sideways to see the whole road.
            </span>
          )}
        </p>
        <div
          role="group"
          aria-label="View"
          className="inline-flex rounded-full bg-white/8 p-1 ring-1 ring-white/10"
        >
          {(["map", "list"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => {
                setView(v);
                setSelected(null);
              }}
              className={`inline-flex min-h-10 items-center rounded-full px-4 text-base capitalize transition-colors ${
                view === v ? "bg-inv-ink text-ink" : "text-inv-muted hover:text-inv-ink"
              }`}
            >
              {v} view
            </button>
          ))}
        </div>
      </div>

      {view === "map" ? (
        // While the panel is open on a wide screen it covers the right 30rem, so the map slides left to keep the picked
        // stop in view.
        <div
          className={`mx-auto max-w-[90rem] px-2 transition-transform duration-500 ease-out sm:px-6 ${
            selected ? "md:-translate-x-56" : ""
          }`}
        >
          <RoadWorld selected={selected} onSelect={setSelected} />
        </div>
      ) : (
        <ol className="mx-auto grid max-w-6xl gap-3 px-5 pt-8 sm:px-8">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/projects/${p.slug}`}
                className="group grid grid-cols-[6rem_1fr] items-center gap-5 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 transition-transform hover:-translate-y-0.5 sm:grid-cols-[9rem_1fr_auto] sm:pr-6"
              >
                <ProjectImage
                  src={p.image}
                  alt=""
                  code={p.code}
                  tone="dark"
                  sizes="9rem"
                  className="aspect-[4/3] w-full rounded-xl"
                />
                <span className="grid gap-1">
                  <span className="text-sm text-inv-muted">
                    {p.companyLabel} · {p.period}
                  </span>
                  <span className="text-xl tracking-tight">{p.title}</span>
                  <span className="hidden text-inv-muted sm:block">
                    {p.summary}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="hidden text-xl transition-transform group-hover:translate-x-1 sm:block"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}

      <footer className="mx-auto mt-16 grid max-w-6xl gap-1 px-5 sm:px-8">
        <h2 className="text-base text-inv-muted">Education</h2>
        <p className="text-2xl tracking-tight">
          {profile.education.school}
          <span className="text-inv-muted">
            {" "}
            · {profile.education.degree} · {profile.education.period}
          </span>
        </p>
      </footer>

      <AnimatePresence>
        {selected && (
          <Panel
            key={selected.slug}
            project={selected}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
