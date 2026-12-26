"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { protos } from "./protos";

/** Temporary bar for comparing prototypes. Delete with the /proto folder. */
export function ProtoSwitcher() {
  const pathname = usePathname();
  // The journey page has its own travel scene along the bottom; its name in the top bar links back to all prototypes.
  if (pathname === "/proto/journey") return null;
  return (
    <nav
      aria-label="Prototypes"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-ink/90 p-1 text-sm text-inv-ink shadow-lg backdrop-blur"
    >
      <Link href="/" className="rounded-full px-3 py-2 text-inv-muted transition-colors hover:text-inv-ink">
        All
      </Link>
      {protos.map((p, i) => {
        const active = pathname === p.href;
        return (
          <Link
            key={p.href}
            href={p.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-2 transition-colors ${
              active ? "bg-inv-ink text-ink" : "text-inv-muted hover:text-inv-ink"
            }`}
          >
            <span className="sm:hidden">{i + 1}</span>
            <span className="hidden sm:inline">{p.short}</span>
          </Link>
        );
      })}
    </nav>
  );
}
