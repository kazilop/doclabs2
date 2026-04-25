"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { deviceStatusLabel, calibrationStatusLabel, deviceCriticalityLabel } from "@/lib/labels";
import { format, differenceInDays } from "date-fns";
import { ru } from "date-fns/locale";
import { DeviceFormDialog } from "@/components/catalog/device-form-dialog";
import { CalibrationFormDialog } from "@/components/catalog/calibration-form-dialog";
import { FgisImportDialog } from "@/components/catalog/fgis-import-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Pencil,
  FlaskConical,
  Search,
  SlidersHorizontal,
  ChevronDown,
  LayoutGrid,
  List,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  ArrowUpRight,
  XCircle,
  Download,
} from "lucide-react";
import type { DeviceStatus, CalibrationStatus } from "@prisma/client";

export type DeviceRow = {
  id: string;
  name: string;
  model: string | null;
  serialNumber: string;
  manufacturer: string | null;
  type: string | null;
  manufactureYear: number | null;
  criticality: import("@prisma/client").DeviceCriticality;
  blockedFromUse: boolean;
  warrantyUntil: string | null;
  firmwareVersion: string | null;
  storageConditionsNote: string | null;
  photoUrl: string | null;
  status: DeviceStatus;
  companyId: string;
  company: { name: string } | null;
  calibrations: { expiryDate: string; status: CalibrationStatus }[];
};

type Props = {
  rows: DeviceRow[];
  canManage: boolean;
  companies: { id: string; name: string }[];
  userHasCompany: boolean;
};

const statusColors: Record<DeviceStatus, string> = {
  ACTIVE: "bg-emerald-100 text-emerald-700 border-emerald-200",
  PRESERVED: "bg-slate-100 text-slate-600 border-slate-200",
  RENTED: "bg-blue-100 text-blue-700 border-blue-200",
  IN_REPAIR: "bg-amber-100 text-amber-700 border-amber-200",
  RETIRED: "bg-red-100 text-red-600 border-red-200",
};

const calStatusConfig: Record<CalibrationStatus, { icon: typeof CheckCircle2; color: string; bg: string }> = {
  VALID: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
  EXPIRING: { icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
  EXPIRED: { icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
};

const criticalityDot: Record<string, string> = {
  LOW: "bg-emerald-400",
  MEDIUM: "bg-blue-400",
  HIGH: "bg-amber-400",
  CRITICAL: "bg-red-500",
};

function CalibrationBadge({ cal }: { cal: { expiryDate: string; status: CalibrationStatus } | undefined }) {
  if (!cal) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
        <SlidersHorizontal className="w-3 h-3" />
        Нет поверки
      </span>
    );
  }

  const cfg = calStatusConfig[cal.status];
  const Icon = cfg.icon;
  const daysLeft = differenceInDays(new Date(cal.expiryDate), new Date());

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-lg ${cfg.bg} ${cfg.color}`}>
      <Icon className="w-3 h-3" />
      {format(new Date(cal.expiryDate), "d MMM yyyy", { locale: ru })}
      {cal.status === "EXPIRING" && daysLeft >= 0 && (
        <span className="opacity-75">({daysLeft} дн.)</span>
      )}
    </span>
  );
}

function DeviceCard({
  device,
  canManage,
  onEdit,
  onCalibrate,
}: {
  device: DeviceRow;
  canManage: boolean;
  onEdit: (d: DeviceRow) => void;
  onCalibrate: (d: { id: string; label: string }) => void;
}) {
  const cal = device.calibrations[0];

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 hover:border-blue-200 hover:shadow-md shadow-sm transition-all duration-200 overflow-hidden flex flex-col">
      {/* Photo / placeholder */}
      <div className="relative h-36 bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
        {device.photoUrl ? (
          <Image
            src={device.photoUrl}
            alt={device.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Cpu className="w-10 h-10 text-slate-200" />
          </div>
        )}
        {/* Status badge */}
        <div className="absolute top-2 left-2">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusColors[device.status]}`}>
            {deviceStatusLabel[device.status]}
          </span>
        </div>
        {/* Blocked warning */}
        {device.blockedFromUse && (
          <div className="absolute top-2 right-2">
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 flex items-center gap-1">
              <AlertTriangle className="w-2.5 h-2.5" /> Блок
            </span>
          </div>
        )}
        {/* Criticality dot */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${criticalityDot[device.criticality] ?? "bg-slate-400"}`} />
          <span className="text-[10px] text-white font-medium drop-shadow">
            {deviceCriticalityLabel[device.criticality]}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 flex flex-col gap-2">
        <div>
          <Link
            href={`/devices/${device.id}`}
            className="font-semibold text-slate-900 text-sm leading-tight hover:text-blue-600 transition-colors line-clamp-2"
          >
            {device.name}
          </Link>
          {device.model && (
            <p className="text-xs text-slate-500 mt-0.5">{device.model}</p>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono bg-slate-50 rounded-lg px-2.5 py-1.5">
          <span className="text-slate-400">№</span>
          {device.serialNumber}
        </div>

        {device.manufacturer && (
          <p className="text-xs text-slate-500 truncate">{device.manufacturer}</p>
        )}

        <div className="mt-auto pt-2 border-t border-slate-100">
          <CalibrationBadge cal={cal} />
        </div>
      </div>

      {/* Actions */}
      {canManage && (
        <div className="flex border-t border-slate-100">
          <button
            type="button"
            onClick={() => onCalibrate({ id: device.id, label: `${device.name} (${device.serialNumber})` })}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors border-r border-slate-100"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Поверка
          </button>
          <button
            type="button"
            onClick={() => onEdit(device)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors border-r border-slate-100"
          >
            <Pencil className="w-3.5 h-3.5" />
            Изменить
          </button>
          <Link
            href={`/devices/${device.id}`}
            className="flex items-center justify-center px-3 py-2.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}

export function DevicesTableClient({ rows, canManage, companies, userHasCompany }: Props) {
  const [createOpen, setCreateOpen] = useState(false);
  const [fgisOpen, setFgisOpen] = useState(false);
  const [editInitial, setEditInitial] = useState<DeviceRow | null>(null);
  const [calDevice, setCalDevice] = useState<{ id: string; label: string } | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | DeviceStatus>("ALL");
  const [calibrationFilter, setCalibrationFilter] = useState<"ALL" | CalibrationStatus | "NONE">("ALL");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      const cal = row.calibrations[0];
      const matchesQuery =
        q.length === 0 ||
        [row.name, row.model, row.serialNumber, row.manufacturer, row.type, row.company?.name]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      const matchesStatus = statusFilter === "ALL" || row.status === statusFilter;
      const matchesCal =
        calibrationFilter === "ALL" ||
        (calibrationFilter === "NONE" ? !cal : cal?.status === calibrationFilter);
      return matchesQuery && matchesStatus && matchesCal;
    });
  }, [rows, query, statusFilter, calibrationFilter]);

  const attention = filteredRows.filter(
    (r) => r.calibrations[0]?.status === "EXPIRING" || r.calibrations[0]?.status === "EXPIRED"
  ).length;

  return (
    <>
      {/* ── Toolbar ─────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">Реестр средств измерения</h2>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-full px-2.5 py-1 font-medium">
                Всего: {rows.length}
              </span>
              <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-600 border border-blue-100 rounded-full px-2.5 py-1 font-medium">
                В фильтре: {filteredRows.length}
              </span>
              {attention > 0 && (
                <span className="inline-flex items-center gap-1 text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2.5 py-1 font-medium">
                  <AlertTriangle className="w-3 h-3" />
                  Требуют внимания: {attention}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* View toggle */}
            <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`px-2.5 py-1.5 transition-colors ${viewMode === "cards" ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                title="Карточки"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-2.5 py-1.5 transition-colors ${viewMode === "table" ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                title="Таблица"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <a
              href="/api/devices/export"
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors bg-white"
              title="Экспорт в Excel"
            >
              <Download className="w-3.5 h-3.5" />
              Excel
            </a>

            {canManage && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" className="gap-1.5 h-9">
                    <Plus className="h-4 w-4" />
                    Добавить СИ
                    <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => setCreateOpen(true)}>Вручную</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setFgisOpen(true)}>
                    Импорт из ФГИС «Аршин»
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_180px_200px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по наименованию, модели, серийному номеру..."
              className="pl-9 h-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as "ALL" | DeviceStatus)}>
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Статус СИ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Все статусы СИ</SelectItem>
              {Object.entries(deviceStatusLabel).map(([k, l]) => (
                <SelectItem key={k} value={k}>{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={calibrationFilter}
            onValueChange={(v) => setCalibrationFilter(v as "ALL" | CalibrationStatus | "NONE")}
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Состояние поверки" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Все состояния поверки</SelectItem>
              <SelectItem value="NONE">Без поверки</SelectItem>
              {Object.entries(calibrationStatusLabel).map(([k, l]) => (
                <SelectItem key={k} value={k}>{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ── Content ─────────────────────────────── */}
      {filteredRows.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 py-16 text-center">
          <SlidersHorizontal className="mx-auto mb-3 h-10 w-10 text-slate-200" />
          <p className="text-slate-500 font-medium">
            {rows.length === 0 ? "Реестр пуст" : "По фильтрам ничего не найдено"}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            {rows.length === 0 && canManage ? "Нажмите «Добавить СИ» чтобы начать" : "Попробуйте изменить фильтры"}
          </p>
        </div>
      ) : viewMode === "cards" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredRows.map((d) => (
            <DeviceCard
              key={d.id}
              device={d}
              canManage={canManage}
              onEdit={setEditInitial}
              onCalibrate={setCalDevice}
            />
          ))}
        </div>
      ) : (
        /* ── Table view ─────────────────────────── */
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-left text-slate-600">
                  <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wide">Наименование</th>
                  <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wide">Серийный №</th>
                  <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wide hidden lg:table-cell">Компания</th>
                  <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wide">Статус</th>
                  <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wide">Поверка до</th>
                  {canManage && <th className="px-4 py-3 w-32" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.map((d) => {
                  const cal = d.calibrations[0];
                  return (
                    <tr key={d.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {/* Mini photo */}
                          <div className="w-8 h-8 rounded-lg bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                            {d.photoUrl ? (
                              <Image
                                src={d.photoUrl}
                                alt={d.name}
                                width={32}
                                height={32}
                                className="object-cover w-full h-full"
                              />
                            ) : (
                              <Cpu className="w-4 h-4 text-slate-300" />
                            )}
                          </div>
                          <div>
                            <Link href={`/devices/${d.id}`} className="font-medium text-slate-900 hover:text-blue-600 transition-colors">
                              {d.name}
                            </Link>
                            {d.model && (
                              <p className="text-xs text-slate-500">{d.model}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-mono text-xs">{d.serialNumber}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs hidden lg:table-cell">
                        {d.company?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusColors[d.status]}`}>
                            {deviceStatusLabel[d.status]}
                          </span>
                          {d.blockedFromUse && (
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full border bg-red-50 text-red-600 border-red-200">
                              Блок
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <CalibrationBadge cal={cal} />
                      </td>
                      {canManage && (
                        <td className="px-4 py-2">
                          <div className="flex gap-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs gap-1"
                              onClick={() => setCalDevice({ id: d.id, label: `${d.name} (${d.serialNumber})` })}
                            >
                              <FlaskConical className="h-3 w-3" />
                              Поверка
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs gap-1"
                              onClick={() => setEditInitial(d)}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Dialogs ──────────────────────────────── */}
      <DeviceFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        initial={null}
        companies={companies}
        userHasCompany={userHasCompany}
      />
      <DeviceFormDialog
        open={!!editInitial}
        onOpenChange={(v) => !v && setEditInitial(null)}
        mode="edit"
        initial={
          editInitial
            ? {
                id: editInitial.id,
                name: editInitial.name,
                serialNumber: editInitial.serialNumber,
                model: editInitial.model,
                manufacturer: editInitial.manufacturer,
                type: editInitial.type,
                manufactureYear: editInitial.manufactureYear,
                criticality: editInitial.criticality,
                blockedFromUse: editInitial.blockedFromUse,
                warrantyUntil: editInitial.warrantyUntil,
                firmwareVersion: editInitial.firmwareVersion,
                storageConditionsNote: editInitial.storageConditionsNote,
                status: editInitial.status,
                companyId: editInitial.companyId,
              }
            : null
        }
        companies={companies}
        userHasCompany={userHasCompany}
      />
      <FgisImportDialog
        open={fgisOpen}
        onOpenChange={setFgisOpen}
        companies={companies}
        userHasCompany={userHasCompany}
      />
      {calDevice && (
        <CalibrationFormDialog
          open={!!calDevice}
          onOpenChange={(v) => !v && setCalDevice(null)}
          mode="create"
          deviceId={calDevice.id}
          deviceLabel={calDevice.label}
        />
      )}
    </>
  );
}
