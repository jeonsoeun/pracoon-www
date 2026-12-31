"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/Icon";
import { ProjectImage } from "@/components/ProjectImage";
import { profile } from "@/content/profile";
import { projects, type Project } from "@/content/projects";
import { RoadWorld, stopStageX } from "./RoadWorld";

const ease = [0.22, 1, 0.36, 1] as const;

function Panel({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const title = useRef<HTMLHeadingElement>(null);
  // Focus moves into the panel when it opens, so keyboard and screen-reader users land on the project.
  useEffect(() => title.current?.focus({ preventScroll: true }), [project.slug]);
  const offset = reduce ? 0 : 40;
  return (
    <motion.aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="panel-title"
      initial={{ opacity: 0, y: offset }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: offset }}
      transition={{ duration: 0.35, ease }}
      className="fixed inset-x-3 bottom-20 z-50 flex max-h-[70dvh] flex-col overflow-hidden rounded-2xl bg-[#121317] text-inv-ink shadow-2xl ring-1 shadow-black ring-white/10 md:inset-x-auto md:top-6 md:right-6 md:bottom-6 md:max-h-none md:w-[28rem]"
    >
      <div className="grid gap-5 overflow-y-auto p-6 sm:p-8">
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
            <Icon name="close" />
          </button>
        </div>
        <h2
          ref={title}
          tabIndex={-1}
          id="panel-title"
          className="text-3xl outline-none leading-tight tracking-[-0.03em] sm:text-4xl"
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
      </div>
      {/* the way to the detail page stays in view however long the project is */}
      <div className="border-t border-white/10 px-6 py-4 sm:px-8">
        <Link
          href={`/projects/${project.slug}`}
          className="group inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-inv-ink px-6 text-lg text-ink transition-transform hover:-translate-y-0.5"
        >
          More details
          <Icon
            name="arrowRight"
            className="size-5 transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>
    </motion.aside>
  );
}

export default function RoadPrototype() {
  const [selected, setSelected] = useState<Project | null>(null);
  const [view, setView] = useState<"map" | "list">("map");
  const reduce = useReducedMotion();
  // The control that opened the panel gets focus back when it closes.
  const opener = useRef<HTMLElement | null>(null);
  const open = (p: Project | null) => {
    if (p && !selected) opener.current = document.activeElement as HTMLElement | null;
    setSelected(p);
  };
  const close = () => {
    setSelected(null);
    opener.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setSelected(null);
      opener.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // The open panel covers the right 30rem of a wide screen: the map slides left only when the picked stop is under it.
  const shift = selected && stopStageX(selected.slug) > 0.55;

  return (
    <main className="min-h-dvh bg-ink pb-32 text-inv-ink">
      {/* Intro */}
      <header className="mx-auto grid max-w-6xl gap-6 px-5 pt-12 pb-2 sm:px-8 sm:pt-16">
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className="grid gap-5"
        >
          <p className="flex flex-wrap gap-x-2 text-lg font-medium text-inv-muted">
            {[profile.role, profile.experience, profile.location].map((t, i) => (
              <span key={t} className="whitespace-nowrap">
                {i > 0 && <span aria-hidden>· </span>}
                {t}
              </span>
            ))}
          </p>
          <h1 className="text-[clamp(3.25rem,8vw,6rem)] leading-[0.92] tracking-[-0.04em] text-balance">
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
            shift ? "md:-translate-x-56" : ""
          }`}
        >
          <RoadWorld selected={selected} onSelect={open} />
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
                <Icon
                  name="arrowRight"
                  className="hidden size-6 transition-transform group-hover:translate-x-1 sm:block"
                />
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
            onClose={close}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
