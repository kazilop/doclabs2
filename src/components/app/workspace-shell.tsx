"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, LogOut, Bell, ChevronDown, User } from "lucide-react";
import { WorkspaceNav } from "@/components/app/workspace-nav";
import { workspaceSignOut } from "@/app/(workspace)/actions";
import { Button } from "@/components/ui/button";
import { CabinetVariantProvider } from "@/contexts/cabinet-variant-context";
import { WorkspacePageTransition } from "@/components/cabinet/workspace-page-transition";
import { cabinetVisual, type CabinetVariant } from "@/lib/cabinet-theme";
import type { UserRole } from "@prisma/client";

type Props = {
  children: React.ReactNode;
  userName: string;
  userEmail: string;
  roleLabel: string;
  showAdmin: boolean;
  role: UserRole;
  cabinetVariant: CabinetVariant;
};

/** Returns the first letter(s) of the name for avatar fallback */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

/** Role badge colour */
const roleBadgeMap: Record<CabinetVariant, string> = {
  platform: "bg-violet-100 text-violet-700 border-violet-200",
  company_admin: "bg-blue-100 text-blue-700 border-blue-200",
  lab_chief: "bg-emerald-100 text-emerald-700 border-emerald-200",
  engineer: "bg-cyan-100 text-cyan-700 border-cyan-200",
};

export function WorkspaceShell({
  children,
  userName,
  userEmail,
  roleLabel,
  showAdmin,
  role,
  cabinetVariant,
}: Props) {
  const v = cabinetVisual[cabinetVariant];
  const prefersReducedMotion = useReducedMotion();
  const initials = getInitials(userName);
  const badgeClass = roleBadgeMap[cabinetVariant];

  return (
    <CabinetVariantProvider value={cabinetVariant}>
      <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
        <WorkspaceNav showAdmin={showAdmin} role={role} />

        <div className="flex-1 flex flex-col min-w-0">
          {/* ── Header ─────────────────────────────────── */}
          <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/70 shadow-sm shadow-slate-100/60">
            {/* Gradient underline */}
            <div
              className={`absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r opacity-80 ${v.headerUnderline}`}
              aria-hidden
            />

            <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3">
              {/* Left: user identity */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }}
                animate={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-3 min-w-0"
              >
                {/* Avatar */}
                <div
                  className={`w-9 h-9 rounded-xl bg-gradient-to-br ${v.heroGradient} flex items-center justify-center text-white text-xs font-bold shadow-md shrink-0`}
                >
                  {initials}
                </div>
                {/* Name + role */}
                <div className="min-w-0 hidden sm:block">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900 truncate max-w-[160px]">
                      {userName}
                    </p>
                    <span
                      className={`inline-flex items-center border rounded-full px-2 py-0.5 text-[10px] font-semibold leading-none shrink-0 ${badgeClass}`}
                    >
                      {roleLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate max-w-[220px]">{userEmail}</p>
                </div>
              </motion.div>

              {/* Right: actions */}
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:flex text-slate-500 hover:text-slate-700 hover:bg-slate-100 gap-1.5 h-8"
                  asChild
                >
                  <Link href="/">
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span className="text-xs">Сайт</span>
                  </Link>
                </Button>

                <form action={workspaceSignOut}>
                  <Button
                    type="submit"
                    variant="ghost"
                    size="sm"
                    className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 gap-1.5 h-8"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="text-xs hidden sm:inline">Выйти</span>
                  </Button>
                </form>
              </div>
            </div>
          </header>

          {/* ── Main content ───────────────────────────── */}
          <main className="flex-1 p-4 md:p-6 xl:p-8">
            <div className="max-w-[1400px] mx-auto">
              <WorkspacePageTransition>{children}</WorkspacePageTransition>
            </div>
          </main>
        </div>
      </div>
    </CabinetVariantProvider>
  );
}
