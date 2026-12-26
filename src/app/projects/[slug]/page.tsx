import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/BackLink";
import { ProjectImage } from "@/components/ProjectImage";
import { getProject, projects } from "@/content/projects";
import { profile } from "@/content/profile";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  return project ? { title: `${project.title} · ${profile.name}`, description: project.summary } : {};
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];
  const { detail } = project;

  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
      <nav className="flex h-20 items-center">
        <BackLink />
      </nav>

      <header className="grid gap-6 border-b border-line pb-10 pt-6 md:pt-12">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span className="font-medium text-accent">{project.companyLabel}</span>
          <span aria-hidden>·</span>
          <span>{project.period}</span>
          <span aria-hidden>·</span>
          <span>{project.status}</span>
        </p>
        <h1 className="max-w-4xl text-4xl leading-[1.05] tracking-[-0.03em] text-balance sm:text-6xl">
          {project.title}
        </h1>
        <p className="max-w-2xl text-lg text-muted">{project.summary}</p>
      </header>

      <ProjectImage
        src={project.image}
        alt={project.title}
        code={project.code}
        priority
        sizes="(min-width: 1152px) 1152px, 100vw"
        className="mt-10 aspect-[16/9] w-full rounded-2xl"
      />

      <section className="grid gap-10 py-16 md:grid-cols-[1fr_18rem] md:gap-16">
        <div className="grid gap-8">
          <h2 className="text-2xl tracking-tight">Overview</h2>
          <p className="max-w-[62ch] text-lg">{detail.overview}</p>
          <ul className="grid max-w-[62ch] gap-4">
            {detail.work.map((w) => (
              <li key={w} className="grid grid-cols-[1.25rem_1fr] gap-2">
                <span aria-hidden className="mt-[0.7em] h-px w-3 bg-accent" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
        <aside className="grid content-start gap-3">
          <h2 className="text-sm font-medium text-muted">Stack</h2>
          <ul className="flex flex-wrap gap-2">
            {project.skills.map((s) => (
              <li key={s} className="rounded-full border border-line px-3 py-1 text-sm">
                {s}
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section className="grid gap-8 border-t border-line py-16">
        <h2 className="text-2xl tracking-tight">Hard problems I solved</h2>
        <ol className="grid gap-6">
          {detail.challenges.map((c, i) => (
            <li key={c.title} className="grid gap-5 rounded-2xl bg-surface p-6 sm:p-8">
              <h3 className="flex items-baseline gap-4 text-xl tracking-tight">
                <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                {c.title}
              </h3>
              <dl className="grid gap-5 md:grid-cols-3 md:gap-8">
                {(
                  [
                    ["Problem", c.problem],
                    ["Cause", c.cause],
                    ["Fix", c.fix],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="grid content-start gap-1.5">
                    <dt className="text-sm font-medium text-muted">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-8 border-t border-line py-16">
        <h2 className="text-2xl tracking-tight">Screens</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {detail.screens.map((s) => (
            <ProjectImage
              key={s.alt}
              src={s.src}
              alt={s.alt}
              code={project.code}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="aspect-[4/3] w-full rounded-xl"
            />
          ))}
        </div>
      </section>

      <section className="grid gap-6 border-t border-line py-16">
        <h2 className="text-2xl tracking-tight">Looking back</h2>
        {detail.reflection ? (
          <p className="max-w-[62ch] text-lg">{detail.reflection}</p>
        ) : (
          <p className="max-w-[62ch] rounded-xl border border-dashed border-line p-6 text-muted">
            Your reflection on this project goes here.
          </p>
        )}
      </section>

      <Link
        href={`/projects/${next.slug}`}
        className="group mt-8 grid gap-2 rounded-2xl bg-ink p-8 text-inv-ink transition-transform hover:-translate-y-0.5 sm:p-10"
      >
        <span className="text-sm text-inv-muted">Next project · {next.companyLabel}</span>
        <span className="flex items-center justify-between gap-6 text-2xl tracking-tight sm:text-4xl">
          {next.title}
          <span aria-hidden className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </span>
      </Link>
    </main>
  );
}
