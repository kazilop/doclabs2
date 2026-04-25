"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { CabinetVariant } from "@/lib/cabinet-theme";
import { cabinetVisual } from "@/lib/cabinet-theme";

type Props = {
  variant: CabinetVariant;
  title: string;
  subtitle: string;
  badge: string;
  companyLine?: string | null;
  /** Подсказка под блоком компании (например сопоставление специалиста). */
  detailLine?: string | null;
};

export function CabinetHero({ variant, title, subtitle, badge, companyLine, detailLine }: Props) {
  const v = cabinetVisual[variant];
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${v.heroGradient} px-6 py-8 md:px-10 md:py-10 text-white shadow-xl shadow-slate-900/20`}
    >
      <div
        className={`pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl ${v.heroOrb1}`}
        aria-hidden
      />
      <div
        className={`pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full blur-3xl ${v.heroOrb2}`}
        aria-hidden
      />
      <div className="relative z-10 max-w-3xl">
        <motion.span
          initial={prefersReducedMotion ? false : { opacity: 0, x: -12 }}
          animate={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
          transition={{ delay: 0.08, duration: 0.35 }}
          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${v.badgeClass}`}
        >
          {badge}
        </motion.span>
        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="section-title mt-4 text-2xl font-bold tracking-tight md:text-3xl lg:text-4xl"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={prefersReducedMotion ? undefined : { opacity: 1 }}
          transition={{ delay: 0.18, duration: 0.4 }}
          className="mt-3 text-sm leading-relaxed text-white/80 md:text-base"
        >
          {subtitle}
        </motion.p>
        {(companyLine || detailLine) && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1 }}
            transition={{ delay: 0.24, duration: 0.35 }}
            className="mt-5 space-y-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
          >
            {companyLine && <p className="text-sm font-medium text-white/90">{companyLine}</p>}
            {detailLine && <p className="text-xs text-white/70 leading-relaxed">{detailLine}</p>}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
