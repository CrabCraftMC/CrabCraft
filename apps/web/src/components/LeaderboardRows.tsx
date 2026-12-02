"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "framer-motion";

const rowTransition: Transition = {
  layout: { type: "spring", stiffness: 280, damping: 31, mass: 0.9 },
  y: { duration: 0.24, ease: "easeOut" },
  opacity: { duration: 0.2, ease: "easeOut" },
};

export default function LeaderboardRows({ rows }: {
  rows: { id: string; content: ReactNode }[];
}) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative isolate" data-leaderboard-rows>
      <AnimatePresence initial={false} mode="popLayout">
        {rows.map(({ id, content }) => (
          <motion.div
            key={id}
            data-leaderboard-row
            layout={reducedMotion ? false : "position"}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8, pointerEvents: "none" }}
            transition={rowTransition}
          >
            {content}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
