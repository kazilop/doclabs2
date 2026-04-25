import type { UserRole } from "@prisma/client";

export type CabinetVariant = "platform" | "company_admin" | "lab_chief" | "engineer";

export function resolveCabinetVariant(
  role: UserRole,
  isPlatformSuper: boolean
): CabinetVariant {
  if (isPlatformSuper) return "platform";
  if (role === "COMPANY_ADMIN" || (role === "SUPER_ADMIN" && !isPlatformSuper)) {
    return "company_admin";
  }
  if (role === "LAB_CHIEF") return "lab_chief";
  return "engineer";
}

/** Tailwind классы для градиентов и акцентов (без динамических шаблонных строк). */
export const cabinetVisual: Record<
  CabinetVariant,
  {
    heroGradient: string;
    heroOrb1: string;
    heroOrb2: string;
    badgeClass: string;
    statRing: string;
    sidebarAccent: string;
    navActive: string;
    headerUnderline: string;
  }
> = {
  platform: {
    heroGradient: "from-violet-950 via-violet-900 to-indigo-950",
    heroOrb1: "bg-fuchsia-500/30",
    heroOrb2: "bg-violet-400/20",
    badgeClass: "bg-white/15 text-violet-100 border-white/20",
    statRing: "ring-violet-500/20 hover:ring-violet-500/40",
    sidebarAccent: "from-violet-500 to-fuchsia-500",
    navActive: "bg-violet-500/15 text-violet-900 border-l-4 border-violet-600",
    headerUnderline: "from-violet-500 to-fuchsia-500",
  },
  company_admin: {
    heroGradient: "from-slate-900 via-blue-950 to-slate-900",
    heroOrb1: "bg-blue-500/25",
    heroOrb2: "bg-sky-400/15",
    badgeClass: "bg-white/10 text-blue-100 border-white/15",
    statRing: "ring-blue-500/15 hover:ring-blue-500/35",
    sidebarAccent: "from-blue-600 to-sky-500",
    navActive: "bg-blue-500/12 text-blue-900 border-l-4 border-blue-600",
    headerUnderline: "from-blue-600 to-sky-500",
  },
  lab_chief: {
    heroGradient: "from-emerald-950 via-teal-950 to-slate-900",
    heroOrb1: "bg-emerald-400/25",
    heroOrb2: "bg-teal-300/15",
    badgeClass: "bg-white/10 text-emerald-100 border-white/15",
    statRing: "ring-emerald-500/15 hover:ring-emerald-500/35",
    sidebarAccent: "from-emerald-500 to-teal-500",
    navActive: "bg-emerald-500/12 text-emerald-950 border-l-4 border-emerald-600",
    headerUnderline: "from-emerald-500 to-teal-500",
  },
  engineer: {
    heroGradient: "from-slate-900 via-cyan-950 to-slate-900",
    heroOrb1: "bg-cyan-500/20",
    heroOrb2: "bg-blue-400/10",
    badgeClass: "bg-white/10 text-cyan-100 border-white/15",
    statRing: "ring-cyan-500/15 hover:ring-cyan-500/35",
    sidebarAccent: "from-cyan-500 to-blue-600",
    navActive: "bg-cyan-500/12 text-cyan-950 border-l-4 border-cyan-600",
    headerUnderline: "from-cyan-500 to-blue-600",
  },
};

export const cabinetCopy: Record<
  CabinetVariant,
  { title: string; subtitle: string; badge: string }
> = {
  platform: {
    title: "Центр управления платформой",
    subtitle: "Сводка по компаниям, пользователям и срокам поверок во всей системе.",
    badge: "Супер-администратор",
  },
  company_admin: {
    title: "Кабинет администратора компании",
    subtitle: "Управление лабораториями, средствами измерения, специалистами и отчётностью.",
    badge: "Администратор",
  },
  lab_chief: {
    title: "Кабинет начальника лаборатории",
    subtitle: "Контроль закреплённых лабораторий, средств измерения и сроков поверок.",
    badge: "Начальник лаборатории",
  },
  engineer: {
    title: "Рабочий кабинет специалиста",
    subtitle: "Доступ к реестру средств измерения, отчётам и журналу движений в режиме просмотра.",
    badge: "Специалист",
  },
};
