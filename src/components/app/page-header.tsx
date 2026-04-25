"use client";

import { cn } from "@/lib/utils";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  meta?: string[];
  actions?: React.ReactNode;
  className?: string;
};

export function PageHeader({ eyebrow, title, description, meta = [], actions, className }: Props) {
  return (
    <section
      className={cn(
        "surface-card rounded-3xl px-5 py-5 sm:px-6 sm:py-6",
        "flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between",
        className
      )}
    >
      <div className="min-w-0 space-y-3">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">{eyebrow}</p>
        )}
        <div className="space-y-2">
          <h1 className="section-title text-2xl font-bold text-slate-950 sm:text-3xl">{title}</h1>
          {description && <p className="max-w-3xl text-sm leading-6 text-slate-600 sm:text-base">{description}</p>}
        </div>
        {meta.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {meta.map((item) => (
              <span
                key={item}
                className="inline-flex items-center rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-medium text-slate-600"
              >
                {item}
              </span>
            ))}
          </div>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </section>
  );
}
