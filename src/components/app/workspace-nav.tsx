"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  Building2,
  Cpu,
  Users,
  FileBarChart,
  ScrollText,
  Shield,
  ClipboardCheck,
  CalendarDays,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { cabinetVisual, type CabinetVariant } from "@/lib/cabinet-theme";
import { useCabinetVariant } from "@/contexts/cabinet-variant-context";
import type { UserRole } from "@prisma/client";

const allItems = [
  { href: "/dashboard", label: "Панель", shortLabel: "Панель", icon: LayoutDashboard },
  { href: "/laboratories", label: "Лаборатории", shortLabel: "Лаб.", icon: Building2 },
  { href: "/devices", label: "Средства измерения", shortLabel: "СИ", icon: Cpu },
  { href: "/engineers", label: "Специалисты", shortLabel: "Кадры", icon: Users },
  { href: "/quality", label: "Качество", shortLabel: "Качество", icon: ClipboardCheck },
  { href: "/schedule", label: "Планирование", shortLabel: "План", icon: CalendarDays },
  { href: "/reports", label: "Отчёты", shortLabel: "Отчёты", icon: FileBarChart },
  { href: "/activity", label: "Журнал", shortLabel: "Журнал", icon: ScrollText },
] as const;

function orderedNav(role: UserRole, variant: CabinetVariant) {
  if (variant === "lab_chief") {
    const labs = allItems.find((i) => i.href === "/laboratories")!;
    const rest = allItems.filter((i) => i.href !== "/laboratories");
    return [rest[0], labs, ...rest.slice(1)];
  }
  if (role === "ENGINEER") {
    return [
      allItems[0],
      allItems[2],
      allItems[1],
      allItems[3],
      allItems[4],
      allItems[5],
      allItems[6],
      allItems[7],
    ];
  }
  return [...allItems];
}

type Props = {
  showAdmin: boolean;
  role: UserRole;
};

export function WorkspaceNav({ showAdmin, role }: Props) {
  const pathname = usePathname();
  const variant = useCabinetVariant();
  const v = cabinetVisual[variant];
  const items = orderedNav(role, variant);
  const prefersReducedMotion = useReducedMotion();

  /* Accent colour used for nav logo line */
  const accentMap: Record<CabinetVariant, string> = {
    platform: "from-violet-500 to-fuchsia-500",
    company_admin: "from-blue-600 to-sky-500",
    lab_chief: "from-emerald-500 to-teal-500",
    engineer: "from-cyan-500 to-blue-600",
  };

  return (
    <aside className="relative shrink-0 border-b md:border-b-0 md:border-r border-slate-200/70 bg-white md:w-64 shadow-sm md:shadow-none flex flex-col">
      {/* Sidebar accent line */}
      <div
        className={`absolute left-0 top-0 hidden h-full w-[3px] bg-gradient-to-b md:block ${accentMap[variant]}`}
        aria-hidden
      />

      {/* Logo / brand */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0 group">
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${v.heroGradient} flex items-center justify-center shadow-md shrink-0`}>
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0 hidden md:block">
            <p className="text-sm font-bold text-slate-900 tracking-tight leading-none">DocLabs</p>
            <p className="text-[10px] text-slate-400 mt-0.5 leading-none">Управление лабораторией</p>
          </div>
        </Link>
        {/* Mobile: show "Навигация" badge */}
        <span className="ml-auto inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-500 md:hidden">
          Меню
        </span>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto no-scrollbar">
        {/* Mobile: grid */}
        <div className="grid grid-cols-4 gap-1.5 p-2.5 sm:grid-cols-4 md:hidden">
          {items.map(({ href, shortLabel, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2.5 text-center text-[10px] font-medium transition-all border",
                  active
                    ? `${v.navActive} shadow-sm`
                    : "text-slate-500 border-transparent hover:bg-slate-50 hover:text-slate-800"
                )}
              >
                <Icon className={cn("h-4 w-4", active ? "opacity-100" : "opacity-50")} />
                <span className="leading-tight">{shortLabel}</span>
              </Link>
            );
          })}
          {showAdmin && (
            <Link
              href="/admin"
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2.5 text-[10px] font-medium transition-all border",
                pathname.startsWith("/admin")
                  ? "bg-violet-500/12 text-violet-900 border-violet-400/40"
                  : "text-slate-500 border-transparent hover:bg-slate-50"
              )}
            >
              <Shield className="h-4 w-4 opacity-60" />
              <span>Админ</span>
            </Link>
          )}
        </div>

        {/* Desktop: list */}
        <div className="hidden md:flex md:flex-col gap-0.5 px-3 py-3">
          {/* Section label */}
          <p className="px-2 mb-1 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
            Навигация
          </p>
          {items.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <motion.div
                key={href}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              >
                <Link
                  href={href}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 border",
                    active
                      ? `${v.navActive} shadow-sm`
                      : "text-slate-600 border-transparent hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-opacity",
                      active ? "opacity-100" : "opacity-45 group-hover:opacity-75"
                    )}
                  />
                  <span className="leading-tight">{label}</span>
                </Link>
              </motion.div>
            );
          })}

          {showAdmin && (
            <>
              <div className="my-2 border-t border-slate-100" />
              <p className="px-2 mb-1 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                Система
              </p>
              <motion.div whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}>
                <Link
                  href="/admin"
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all border",
                    pathname.startsWith("/admin")
                      ? "bg-violet-500/12 text-violet-900 border-l-[3px] border-violet-600 pl-[calc(0.75rem-1px)] bg-violet-50"
                      : "text-slate-600 border-transparent hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <Shield className="h-4 w-4 shrink-0 opacity-60 group-hover:opacity-80 transition-opacity" />
                  <span>Администрирование</span>
                </Link>
              </motion.div>
            </>
          )}
        </div>
      </nav>

      {/* Bottom: help hint on desktop */}
      <div className="hidden md:block px-4 pb-4 pt-2 border-t border-slate-100 shrink-0">
        <p className="text-[10px] text-slate-400 leading-snug">
          DocLabs v2 · © 2026
        </p>
      </div>
    </aside>
  );
}
