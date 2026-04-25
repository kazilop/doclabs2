"use client";

import Link from "next/link";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { AlertCircle, Clock, Cpu, Users, ArrowUpRight } from "lucide-react";

type ExpiringItem = {
  id: string;
  label: string;
  subLabel: string;
  type: "device" | "engineer";
  expiryDate: string;
  daysLeft: number;
};

type Props = {
  items: ExpiringItem[];
};

export function TodayControlWidget({ items }: Props) {
  const urgent = items.filter((i) => i.daysLeft <= 7);
  const soon = items.filter((i) => i.daysLeft > 7 && i.daysLeft <= 30);

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">На контроле сегодня</p>
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center mb-3">
            <Clock className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-sm font-medium text-slate-700">Всё в порядке</p>
          <p className="text-xs text-slate-400 mt-1">Нет критичных сроков на ближайшие 30 дней</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">На контроле</p>
        <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full">
          {items.length} объектов
        </span>
      </div>

      {urgent.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-red-600 flex items-center gap-1.5 mb-2">
            <AlertCircle className="w-3.5 h-3.5" />
            Срочно (≤ 7 дней)
          </p>
          <div className="space-y-1.5">
            {urgent.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                href={item.type === "device" ? `/devices/${item.id}` : `/engineers/${item.id}`}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-red-50 border border-red-100 hover:bg-red-100 transition-colors group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {item.type === "device" ? (
                    <Cpu className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  ) : (
                    <Users className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-900 truncate">{item.label}</p>
                    <p className="text-[10px] text-slate-500 truncate">{item.subLabel}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-red-600">{item.daysLeft === 0 ? "Сегодня" : `${item.daysLeft} дн.`}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {soon.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-amber-600 flex items-center gap-1.5 mb-2">
            <Clock className="w-3.5 h-3.5" />
            Скоро (≤ 30 дней) — {soon.length} шт.
          </p>
          <div className="space-y-1">
            {soon.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                href={item.type === "device" ? `/devices/${item.id}` : `/engineers/${item.id}`}
                className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-amber-50 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {item.type === "device" ? (
                    <Cpu className="w-3 h-3 text-amber-500 shrink-0" />
                  ) : (
                    <Users className="w-3 h-3 text-amber-500 shrink-0" />
                  )}
                  <p className="text-xs text-slate-700 truncate">{item.label}</p>
                </div>
                <p className="text-xs text-amber-600 font-medium shrink-0">{item.daysLeft} дн.</p>
              </Link>
            ))}
            {soon.length > 3 && (
              <Link
                href="/reports"
                className="flex items-center gap-1 text-xs text-blue-600 hover:underline mt-1 px-2"
              >
                Ещё {soon.length - 3} → <ArrowUpRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
