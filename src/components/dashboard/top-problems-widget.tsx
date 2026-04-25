"use client";

import Link from "next/link";
import { AlertTriangle, Cpu, Users, ArrowUpRight, XCircle } from "lucide-react";

type ProblemDevice = {
  id: string;
  name: string;
  serialNumber: string;
  issue: string;
  severity: "critical" | "warning";
};

type ProblemEngineer = {
  id: string;
  fullName: string;
  position: string | null;
  issue: string;
  severity: "critical" | "warning";
};

type Props = {
  devices: ProblemDevice[];
  engineers: ProblemEngineer[];
};

export function TopProblemsWidget({ devices, engineers }: Props) {
  const total = devices.length + engineers.length;

  if (total === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Проблемные объекты</p>
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center mb-3">
            <AlertTriangle className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-sm font-medium text-slate-700">Проблем не обнаружено</p>
          <p className="text-xs text-slate-400 mt-1">Все поверки и удостоверения актуальны</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Требуют действий</p>
        <span className="text-xs font-bold bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded-full">
          {total}
        </span>
      </div>

      {devices.length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Cpu className="w-3 h-3" /> СИ ({devices.length})
          </p>
          <div className="space-y-1.5">
            {devices.slice(0, 5).map((d) => (
              <Link
                key={d.id}
                href={`/devices/${d.id}`}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors group border border-transparent hover:border-slate-100"
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${d.severity === "critical" ? "bg-red-100" : "bg-amber-100"}`}>
                  <XCircle className={`w-3.5 h-3.5 ${d.severity === "critical" ? "text-red-500" : "text-amber-500"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-900 truncate">{d.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{d.issue} · {d.serialNumber}</p>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500 transition-colors shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {engineers.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Users className="w-3 h-3" /> Специалисты ({engineers.length})
          </p>
          <div className="space-y-1.5">
            {engineers.slice(0, 5).map((e) => (
              <Link
                key={e.id}
                href={`/engineers/${e.id}`}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors group border border-transparent hover:border-slate-100"
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${e.severity === "critical" ? "bg-red-100" : "bg-amber-100"}`}>
                  <AlertTriangle className={`w-3.5 h-3.5 ${e.severity === "critical" ? "text-red-500" : "text-amber-500"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-900 truncate">{e.fullName}</p>
                  <p className="text-[10px] text-slate-500 truncate">{e.issue}{e.position ? ` · ${e.position}` : ""}</p>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500 transition-colors shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-slate-100">
        <Link
          href="/reports"
          className="text-xs text-blue-600 hover:underline flex items-center gap-1"
        >
          Полный отчёт по проблемам <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
