"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  Cpu,
  FileBarChart,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type QuickAction = {
  title: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

export type QuickActionKey =
  | "devices"
  | "engineers"
  | "laboratories"
  | "reports"
  | "activity"
  | "quality"
  | "schedule";

type Props = {
  actions: QuickActionKey[];
};

export function DashboardQuickActions({ actions }: Props) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="section-title text-lg font-semibold text-slate-950">Быстрые действия</h2>
          <p className="text-sm text-slate-500">Переход к основным рабочим задачам без лишних кликов.</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {actions.map((key) => {
          const action = defaultQuickActions[key];
          const { title, description, href, icon: Icon } = action;
          return (
            <Link key={href} href={href} className="group">
              <Card className="surface-card h-full rounded-3xl transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <CardTitle className="text-base text-slate-900">{title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 text-sm leading-6 text-slate-600">{description}</CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export const defaultQuickActions = {
  devices: { title: "Реестр СИ", description: "Открыть реестр средств измерения и управлять статусами.", href: "/devices", icon: Cpu },
  engineers: { title: "Специалисты", description: "Проверить привязки, удостоверения и кадровый состав.", href: "/engineers", icon: Users },
  laboratories: { title: "Лаборатории", description: "Открыть список лабораторий и закреплённых ресурсов.", href: "/laboratories", icon: Building2 },
  reports: { title: "Отчёты", description: "Посмотреть сроки поверок и удостоверений, выгрузить сводку.", href: "/reports", icon: FileBarChart },
  activity: { title: "Журнал", description: "Открыть историю движений СИ и последние действия.", href: "/activity", icon: ClipboardList },
  quality: {
    title: "Качество",
    description: "CAPA, аудиты, документы, поставщики и риски.",
    href: "/quality",
    icon: ClipboardCheck,
  },
  schedule: {
    title: "План",
    description: "Сроки поверок, обучения и прочие контрольные события.",
    href: "/schedule",
    icon: CalendarDays,
  },
} as const;
