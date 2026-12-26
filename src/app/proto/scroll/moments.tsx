"use client";

import { motion, useReducedMotion } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

/** Old company name rolls up and out, the new one rolls in, like a departure board. */
export function NameSwap({
  from,
  to,
  play,
  delay = 0.3,
}: {
  from: string;
  to: string;
  play: boolean;
  delay?: number;
}) {
  return (
    <span className="relative inline-grid overflow-hidden align-bottom leading-[1.05]">
      <motion.span
        className="col-start-1 row-start-1"
        initial={false}
        animate={play ? { y: "-110%", opacity: 0 } : { y: "0%", opacity: 1 }}
        transition={{ duration: 0.7, ease, delay }}
        aria-hidden
      >
        {from}
      </motion.span>
      <motion.span
        className="col-start-1 row-start-1"
        initial={false}
        animate={play ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
        transition={{ duration: 0.7, ease, delay: delay + 0.08 }}
      >
        {to}
      </motion.span>
    </span>
  );
}

/** One line on a light company screen, about 150px tall: `from ---✈--- to`, with the plane flying left to right. */
export function MoveLine({ from, to, note }: { from: string; to: string; note: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="grid h-[150px] content-center gap-2">
      <p className="flex items-center gap-4 text-3xl tracking-[-0.03em] sm:gap-6 sm:text-5xl">
        <span className="shrink-0">{from}</span>
        <span aria-hidden className="relative h-10 min-w-0 flex-1">
          <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-ink/25" />
          <motion.svg
            viewBox="-26 -22 52 44"
            className="absolute top-1/2 h-9 w-11 -translate-x-1/2 -translate-y-1/2 text-accent"
            initial={false}
            animate={
              reduce
                ? { left: "50%", opacity: 1 }
                : { left: ["0%", "100%"], opacity: [0, 1, 1, 0] }
            }
            transition={
              reduce
                ? { duration: 0 }
                : { duration: 3.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.6, times: [0, 0.15, 0.85, 1] }
            }
          >
            <path
              d="M22 0 L4 -4 L-6 -20 L-12 -20 L-6 -4 L-16 -3 L-21 -10 L-25 -10 L-22 0 L-25 10 L-21 10 L-16 3 L-6 4 L-12 20 L-6 20 L4 4 Z"
              fill="currentColor"
            />
          </motion.svg>
        </span>
        <span className="shrink-0">{to}</span>
      </p>
      <p className="text-base text-muted">{note}</p>
    </div>
  );
}
