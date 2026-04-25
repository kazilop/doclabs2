"use client";

import Link from "next/link";
import { TrendingUp, Building2, Cpu, Users } from "lucide-react";

type Props = {
  companyName: string;
  servicePlan: string;
  labs: { used: number; max: number };
  devices: { used: number; max: number };
  engineers: { used: number; max: number };
};

function UsageBar({
  label,
  icon: Icon,
  used,
  max,
  href,
}: {
  label: string;
  icon: typeof Building2;
  used: number;
  max: number;
  href: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((used / max) * 100)) : 0;
  const isCritical = pct >= 90;
  const isWarning = pct >= 70 && pct < 90;

  const barColor = isCritical
    ? "bg-red-500"
    : isWarning
      ? "bg-amber-400"
      : "bg-blue-500";

  const textColor = isCritical ? "text-red-600" : isWarning ? "text-amber-600" : "text-blue-600";

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <Icon className="w-3.5 h-3.5 text-slate-400" />
          <Link href={href} className="hover:text-blue-600 transition-colors">
            {label}
          </Link>
        </div>
        <span className={`text-xs font-semibold ${textColor}`}>
          {used} / {max}
        </span>
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function PlanUsageWidget({ companyName, servicePlan, labs, devices, engineers }: Props) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Использование тарифа</p>
          <p className="text-sm font-bold text-slate-900 truncate max-w-[160px]">{companyName}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
          <TrendingUp className="w-3 h-3" />
          {servicePlan}
        </span>
      </div>

      <div className="space-y-4">
        <UsageBar label="Лаборатории" icon={Building2} href="/laboratories" {...labs} />
        <UsageBar label="Средства измерения" icon={Cpu} href="/devices" {...devices} />
        <UsageBar label="Специалисты" icon={Users} href="/engineers" {...engineers} />
      </div>

      {(labs.used / labs.max >= 0.9 || devices.used / devices.max >= 0.9 || engineers.used / engineers.max >= 0.9) && (
        <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-700">
          Достигнут лимит по одному из ресурсов. Рассмотрите переход на следующий тариф.
        </div>
      )}
    </div>
  );
}
