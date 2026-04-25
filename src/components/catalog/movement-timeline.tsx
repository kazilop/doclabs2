"use client";

import { format } from "date-fns";
import { ru } from "date-fns/locale";
import {
  PackagePlus,
  PackageCheck,
  Wrench,
  Archive,
  Zap,
  RotateCcw,
  Package,
  ArrowRightLeft,
  Circle,
} from "lucide-react";

type MovementItem = {
  id: string;
  action: string;
  date: string;
  note: string | null;
  targetName: string | null;
  targetType: string | null;
  actorName: string | null;
};

type Props = {
  movements: MovementItem[];
};

const actionConfig: Record<string, { icon: typeof PackagePlus; color: string; bg: string; label: string }> = {
  ISSUED: { icon: PackagePlus, color: "text-blue-600", bg: "bg-blue-100", label: "Выдано" },
  RETURNED: { icon: PackageCheck, color: "text-emerald-600", bg: "bg-emerald-100", label: "Возвращено" },
  RENT_OUT: { icon: ArrowRightLeft, color: "text-violet-600", bg: "bg-violet-100", label: "Передано в аренду" },
  RENT_RETURN: { icon: Package, color: "text-violet-600", bg: "bg-violet-100", label: "Возврат из аренды" },
  PRESERVE: { icon: Archive, color: "text-slate-600", bg: "bg-slate-100", label: "Законсервировано" },
  ACTIVATE: { icon: Zap, color: "text-emerald-600", bg: "bg-emerald-100", label: "Расконсервировано" },
  SEND_TO_REPAIR: { icon: Wrench, color: "text-amber-600", bg: "bg-amber-100", label: "Отправлено на ремонт" },
  RETURN_FROM_REPAIR: { icon: RotateCcw, color: "text-blue-600", bg: "bg-blue-100", label: "Возвращено из ремонта" },
  WRITE_OFF: { icon: Circle, color: "text-red-600", bg: "bg-red-100", label: "Списано" },
  OTHER: { icon: Circle, color: "text-slate-500", bg: "bg-slate-100", label: "Прочее" },
};

export function MovementTimeline({ movements }: Props) {
  if (movements.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400 text-sm">
        История движений пуста
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-[18px] top-2 bottom-2 w-px bg-slate-200" />

      <div className="space-y-4">
        {movements.map((m, i) => {
          const cfg = actionConfig[m.action] ?? actionConfig.OTHER;
          const Icon = cfg.icon;
          const isLast = i === movements.length - 1;

          return (
            <div key={m.id} className="flex gap-4 relative">
              {/* Icon */}
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 z-10 border-2 border-white ${cfg.bg}`}>
                <Icon className={`w-4 h-4 ${cfg.color}`} />
              </div>

              {/* Content */}
              <div className={`flex-1 pb-4 ${isLast ? "" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{cfg.label}</p>
                    {m.targetName && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        {m.targetType === "ENGINEER" ? "Специалист: " : m.targetType === "LABORATORY" ? "Лаборатория: " : ""}
                        {m.targetName}
                      </p>
                    )}
                    {m.note && (
                      <p className="text-xs text-slate-500 mt-0.5 italic">«{m.note}»</p>
                    )}
                    {m.actorName && (
                      <p className="text-[10px] text-slate-400 mt-1">Ответственный: {m.actorName}</p>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 whitespace-nowrap shrink-0">
                    {format(new Date(m.date), "d MMM yyyy", { locale: ru })}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
