import Link from "next/link";
import { protos } from "./proto/protos";

/** Temporary chooser. Replaced by the picked prototype. */
export default function Home() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-5xl content-center gap-12 px-5 py-20 sm:px-8">
      <header className="grid gap-3">
        <p className="text-sm font-medium text-accent">Portfolio prototypes</p>
        <h1 className="text-4xl tracking-[-0.03em] sm:text-5xl">Four ways to show the same projects</h1>
        <p className="max-w-xl text-muted">
          Same content and the same detail page in all four. Open each, then pick one to develop.
        </p>
      </header>
      <ol className="grid gap-4 sm:grid-cols-2">
        {protos.map((p, i) => (
          <li key={p.href}>
            <Link
              href={p.href}
              className="group grid h-full gap-3 rounded-2xl bg-surface p-6 transition-transform hover:-translate-y-0.5 sm:p-8"
            >
              <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex items-center justify-between text-2xl tracking-tight">
                {p.name}
                <span aria-hidden className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
              <span className="text-muted">{p.blurb}</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
