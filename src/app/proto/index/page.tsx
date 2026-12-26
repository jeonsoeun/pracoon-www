"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { ProjectImage } from "@/components/ProjectImage";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

export default function IndexPrototype() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });
  const preview = projects.find((p) => p.slug === hovered);

  return (
    <main
      className="mx-auto max-w-6xl px-5 pb-32 sm:px-8"
      onPointerMove={(e) => {
        x.set(e.clientX + 24);
        y.set(e.clientY - 120);
      }}
    >
      {/* Intro */}
      <header className="grid gap-8 border-b border-ink pt-20 pb-12 sm:pt-28">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-[clamp(3rem,10vw,8.5rem)] leading-[0.9] tracking-[-0.05em]"
        >
          {profile.name}
        </motion.h1>
        <div className="grid gap-6 sm:grid-cols-3">
          <p className="grid">
            <span className="text-sm text-muted">Role</span>
            {profile.role}
          </p>
          <p className="grid">
            <span className="text-sm text-muted">Experience</span>
            {profile.experience} · {profile.location}
          </p>
          <p className="grid">
            <span className="text-sm text-muted">Elsewhere</span>
            <a
              href={profile.linkedin.href}
              target="_blank"
              rel="noreferrer"
              className="w-fit underline decoration-line underline-offset-4 transition-colors hover:decoration-accent"
            >
              LinkedIn ↗
            </a>
          </p>
        </div>
      </header>

      {/* Index */}
      <section aria-labelledby="index-title" className="pt-10">
        <div className="mb-2 hidden grid-cols-[3rem_9rem_1fr_8rem_14rem] gap-4 text-sm text-muted md:grid">
          <span>No.</span>
          <span>Company</span>
          <span id="index-title">Project</span>
          <span>Years</span>
          <span>Stack</span>
        </div>
        <ol onPointerLeave={() => setHovered(null)}>
          {projects.map((p, i) => {
            const isOpen = open === p.slug;
            return (
              <li key={p.slug} className="border-t border-line last:border-b">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : p.slug)}
                  onPointerEnter={() => setHovered(p.slug)}
                  aria-expanded={isOpen}
                  aria-controls={`row-${p.slug}`}
                  className="group grid w-full grid-cols-[2rem_1fr_auto] items-baseline gap-x-4 gap-y-1 py-5 text-left md:grid-cols-[3rem_9rem_1fr_8rem_14rem]"
                >
                  <span className="font-mono text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="hidden text-sm text-accent md:block">{p.companyLabel}</span>
                  <span className="text-2xl tracking-[-0.025em] transition-transform duration-300 group-hover:translate-x-1.5 sm:text-3xl">
                    {p.title}
                    <span className="mt-1 block text-sm tracking-normal text-accent md:hidden">{p.companyLabel}</span>
                  </span>
                  <span className="font-mono text-sm text-muted tabular-nums">{p.period}</span>
                  <span className="hidden truncate text-sm text-muted md:block">{p.skills.slice(0, 3).join(", ")}</span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`row-${p.slug}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-6 pb-8 md:grid-cols-[3rem_9rem_1fr_22rem] md:gap-x-4">
                        <div className="grid content-start gap-4 md:col-start-3">
                          <p className="text-lg">{p.summary}</p>
                          <ul className="grid gap-1.5">
                            {p.did.map((d) => (
                              <li key={d} className="grid grid-cols-[1.25rem_1fr]">
                                <span aria-hidden className="mt-[0.75em] h-px w-3 bg-accent" />
                                {d}
                              </li>
                            ))}
                          </ul>
                          <p className="text-sm text-muted">{p.skills.join(" · ")}</p>
                          <Link
                            href={`/projects/${p.slug}`}
                            className="group/link inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-ink px-5 text-inv-ink transition-transform hover:-translate-y-0.5"
                          >
                            More details
                            <span aria-hidden className="transition-transform group-hover/link:translate-x-1">
                              →
                            </span>
                          </Link>
                        </div>
                        <ProjectImage
                          src={p.image}
                          alt={p.title}
                          code={p.code}
                          sizes="(min-width: 768px) 22rem, 100vw"
                          className="aspect-[4/3] w-full rounded-xl"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </section>

      <footer className="mt-24 grid gap-6 sm:grid-cols-3">
        <h2 className="text-sm text-muted">Education</h2>
        <p className="sm:col-span-2">
          <span className="text-2xl tracking-tight">{profile.education.school}</span>
          <span className="block text-muted">
            {profile.education.degree} · {profile.education.period}
          </span>
        </p>
      </footer>

      {/* Cursor preview, pointer devices only */}
      <AnimatePresence>
        {preview && !open && (
          <motion.div
            key="preview"
            aria-hidden
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.2 }}
            style={{ x: sx, y: sy }}
            className="pointer-events-none fixed top-0 left-0 z-40 hidden w-72 overflow-hidden rounded-xl shadow-2xl [@media(hover:hover)]:md:block"
          >
            <ProjectImage src={preview.image} alt="" code={preview.code} sizes="18rem" className="aspect-[4/3] w-full" />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
