"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import type { CabinetVariant } from "@/lib/cabinet-theme";
import { cabinetVisual } from "@/lib/cabinet-theme";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export type StatItem = {
  title: string;
  value: number;
  href?: string;
  link?: string;
  hint?: string;
};

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.12 },
  },
};

const item = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

type Props = {
  variant: CabinetVariant;
  items: StatItem[];
};

export function AnimatedStatGrid({ variant, items }: Props) {
  const ring = cabinetVisual[variant].statRing;
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      variants={container}
      initial={prefersReducedMotion ? false : "hidden"}
      animate={prefersReducedMotion ? undefined : "show"}
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((s) => (
        <motion.div key={s.title} variants={item}>
          <Card
            className={`surface-card h-full rounded-3xl transition-shadow duration-300 hover:shadow-md ring-1 ring-transparent ${ring}`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <CardDescription className="text-slate-500">{s.title}</CardDescription>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                  <Sparkles className="h-4 w-4" />
                </span>
              </div>
              <CardTitle className="text-3xl tabular-nums text-slate-900">{s.value}</CardTitle>
              {s.hint && <p className="text-xs leading-5 text-slate-500">{s.hint}</p>}
            </CardHeader>
            {s.href && s.link && (
              <CardContent className="pt-0">
                <Button variant="ghost" size="sm" className="px-0 h-auto text-blue-600 hover:text-blue-700" asChild>
                  <Link href={s.href} className="group inline-flex items-center">
                    {s.link}
                    <ArrowRight className="ml-1 h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>
              </CardContent>
            )}
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
