"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deviceStatusLabel, calibrationStatusLabel, deviceCriticalityLabel } from "@/lib/labels";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { DeviceFormDialog } from "@/components/catalog/device-form-dialog";
import { CalibrationFormDialog } from "@/components/catalog/calibration-form-dialog";
import { deleteCalibration } from "@/lib/server/calibration-actions";
import { IssueDeviceAssignmentDialog } from "@/components/catalog/issue-device-assignment-dialog";
import { returnDeviceAssignment } from "@/lib/server/device-assignment-actions";
import { toast } from "@/hooks/use-toast";
import { Pencil, FlaskConical, UserPlus, Undo2, Trash2 } from "lucide-react";
import type { DeviceCriticality, DeviceStatus, CalibrationStatus } from "@prisma/client";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { isCalibrationAttachmentUrl, isLikelyPngAttachmentUrl } from "@/lib/utils";
import { QrCodeModal } from "@/components/catalog/qr-code-modal";

export type CalibrationHistoryRow = {
  id: string;
  date: string;
  expiryDate: string;
  certificateNumber: string;
  fileUrl: string;
  status: CalibrationStatus;
};

export type DeviceAssignmentRow = {
  id: string;
  engineerId: string;
  engineerName: string;
  issuedAt: string;
  returnedAt: string | null;
  comment: string | null;
};

type Props = {
  deviceId: string;
  device: {
    name: string;
    model: string | null;
    serialNumber: string;
    manufacturer: string | null;
    type: string | null;
    manufactureYear: number | null;
    criticality: DeviceCriticality;
    blockedFromUse: boolean;
    warrantyUntil: string | null;
    firmwareVersion: string | null;
    storageConditionsNote: string | null;
    photoUrl: string | null;
    status: DeviceStatus;
    companyId: string;
    company: { name: string } | null;
  };
  calibrations: CalibrationHistoryRow[];
  assignments: DeviceAssignmentRow[];
  pickEngineers: { id: string; fullName: string }[];
  linkedLabs: { id: string; name: string }[];
  canManage: boolean;
  companies: { id: string; name: string }[];
  userHasCompany: boolean;
};

function isHttpUrl(s: string | null): s is string {
  return !!s && /^https?:\/\//i.test(s);
}

function resolveCalibrationFileHref(fileUrl: string): string {
  const m = fileUrl.match(/^\/uploads\/fgis-import\/([^/]+)\/(.+)$/);
  if (!m) return fileUrl;
  const companyId = m[1] ?? "";
  const fileName = m[2] ?? "";
  return `/api/files/fgis/${companyId}/${fileName}`;
}

export function DeviceDetailClient({
  deviceId,
  device,
  calibrations,
  assignments,
  pickEngineers,
  linkedLabs,
  canManage,
  companies,
  userHasCompany,
}: Props) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [calOpen, setCalOpen] = useState(false);
  const [calEdit, setCalEdit] = useState<CalibrationHistoryRow | null>(null);
  const [issueOpen, setIssueOpen] = useState(false);
  const [deleteCalTarget, setDeleteCalTarget] = useState<CalibrationHistoryRow | null>(null);
  const [returnTarget, setReturnTarget] = useState<string | null>(null);

  const latest = calibrations[0];
  const openAssignment = assignments.find((a) => !a.returnedAt);

  async function onDeleteCal(row: CalibrationHistoryRow) {
    const res = await deleteCalibration(row.id);
    if (res.ok) {
      toast({ title: "Удалено" });
      setDeleteCalTarget(null);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  async function onReturn(assignmentId: string) {
    const res = await returnDeviceAssignment(assignmentId);
    if (res.ok) {
      toast({ title: "Возврат зафиксирован" });
      setReturnTarget(null);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{device.name}</h1>
            {device.company && <p className="text-slate-500 mt-1">{device.company.name}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="outline">{deviceStatusLabel[device.status]}</Badge>
              <Badge variant="secondary">{deviceCriticalityLabel[device.criticality]}</Badge>
              {device.blockedFromUse && <Badge variant="destructive">Использование запрещено</Badge>}
              {latest && (
                <span className="text-sm text-slate-600">
                  Поверка до{" "}
                  <strong>
                    {format(new Date(latest.expiryDate), "d MMM yyyy", { locale: ru })}
                  </strong>
                  <span className="text-slate-400 ml-1">
                    ({calibrationStatusLabel[latest.status]})
                  </span>
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <QrCodeModal entityId={deviceId} entityName={device.name} entityType="device" />
            {canManage && (
              <>
                {!openAssignment && pickEngineers.length > 0 && (
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => setIssueOpen(true)}>
                    <UserPlus className="h-4 w-4" />
                    Выдать специалисту
                  </Button>
                )}
                <Button variant="outline" size="sm" className="gap-1" onClick={() => setCalOpen(true)}>
                  <FlaskConical className="h-4 w-4" />
                  Добавить поверку
                </Button>
                <Button size="sm" className="gap-1" onClick={() => setEditOpen(true)}>
                  <Pencil className="h-4 w-4" />
                  Редактировать СИ
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px]">
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Паспортные данные</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 space-y-2">
              <p>
                <span className="text-slate-500">Серийный №:</span>{" "}
                <span className="font-mono text-slate-900">{device.serialNumber}</span>
              </p>
              {device.model && (
                <p>
                  <span className="text-slate-500">Модель:</span> {device.model}
                </p>
              )}
              {device.manufacturer && (
                <p>
                  <span className="text-slate-500">Производитель:</span> {device.manufacturer}
                </p>
              )}
              {device.type && (
                <p>
                  <span className="text-slate-500">Тип / назначение:</span> {device.type}
                </p>
              )}
              {device.manufactureYear != null && (
                <p>
                  <span className="text-slate-500">Год выпуска:</span> {device.manufactureYear}
                </p>
              )}
              {device.warrantyUntil && (
                <p>
                  <span className="text-slate-500">Гарантия до:</span>{" "}
                  {format(new Date(device.warrantyUntil), "d MMM yyyy", { locale: ru })}
                </p>
              )}
              {device.firmwareVersion && (
                <p>
                  <span className="text-slate-500">ПО / прошивка:</span> {device.firmwareVersion}
                </p>
              )}
              {device.storageConditionsNote && (
                <p>
                  <span className="text-slate-500">Условия хранения:</span> {device.storageConditionsNote}
                </p>
              )}
            </CardContent>
          </Card>

          {isHttpUrl(device.photoUrl) && (
            <Card className="shadow-sm border-slate-200 overflow-hidden">
              <CardContent className="p-3">
                <div className="flex max-h-64 items-center justify-center rounded-lg bg-slate-100 p-2">
                  <img
                    src={device.photoUrl}
                    alt={device.name}
                    className="max-h-60 max-w-full object-contain"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {linkedLabs.length > 0 && (
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Лаборатории</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {linkedLabs.map((l) => (
                <Link
                  key={l.id}
                  href={`/laboratories/${l.id}`}
                  className="text-sm text-blue-600 hover:underline"
                >
                  {l.name}
                </Link>
              ))}
            </CardContent>
          </Card>
        )}

        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">Выдача специалистам</h2>
          {openAssignment && (
            <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
              Сейчас на руках у{" "}
              <Link
                href={`/engineers/${openAssignment.engineerId}`}
                className="font-medium underline"
              >
                {openAssignment.engineerName}
              </Link>
              {openAssignment.comment && (
                <span className="block text-xs text-amber-900/80 mt-1">{openAssignment.comment}</span>
              )}
            </p>
          )}
          {assignments.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center text-slate-500">Нет записей о выдаче</CardContent>
            </Card>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                      <th className="px-4 py-3 font-medium">Специалист</th>
                      <th className="px-4 py-3 font-medium">Выдано</th>
                      <th className="px-4 py-3 font-medium">Возврат</th>
                      <th className="px-4 py-3 font-medium hidden md:table-cell">Комментарий</th>
                      {canManage && <th className="px-4 py-3 w-20 font-medium">Действия</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.map((a) => (
                      <tr key={a.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                        <td className="px-4 py-3">
                          <Link
                            href={`/engineers/${a.engineerId}`}
                            className="font-medium text-blue-600 hover:underline"
                          >
                            {a.engineerName}
                          </Link>
                          {!a.returnedAt && (
                            <Badge variant="secondary" className="ml-2 text-xs">
                              на руках
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {format(new Date(a.issuedAt), "d MMM yyyy", { locale: ru })}
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {a.returnedAt
                            ? format(new Date(a.returnedAt), "d MMM yyyy", { locale: ru })
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-xs hidden md:table-cell max-w-[200px] truncate">
                          {a.comment ?? "—"}
                        </td>
                        {canManage && (
                          <td className="px-4 py-2">
                            {!a.returnedAt ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1 text-xs"
                                onClick={() => setReturnTarget(a.id)}
                              >
                                <Undo2 className="h-3 w-3" />
                                Возврат
                              </Button>
                            ) : (
                              "—"
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">История поверок</h2>
          {calibrations.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center text-slate-500">
                Записей о поверке нет
              </CardContent>
            </Card>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                      <th className="px-4 py-3 font-medium">Дата поверки</th>
                      <th className="px-4 py-3 font-medium">Действует до</th>
                      <th className="px-4 py-3 font-medium">№ сертификата</th>
                      <th className="px-4 py-3 font-medium">Статус</th>
                      <th className="px-4 py-3 font-medium">Файл</th>
                      {canManage && <th className="px-4 py-3 font-medium w-24">Действия</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {calibrations.map((c) => (
                      <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {format(new Date(c.date), "d MMM yyyy", { locale: ru })}
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {format(new Date(c.expiryDate), "d MMM yyyy", { locale: ru })}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-800">{c.certificateNumber}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline">{calibrationStatusLabel[c.status]}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          {isCalibrationAttachmentUrl(c.fileUrl) ? (
                            <a
                              href={resolveCalibrationFileHref(c.fileUrl)}
                              target="_blank"
                              rel="noreferrer"
                              {...(isLikelyPngAttachmentUrl(c.fileUrl) ? { download: true } : {})}
                              className="text-blue-600 hover:underline text-xs"
                            >
                              {isLikelyPngAttachmentUrl(c.fileUrl) ? "Скачать PNG" : "Открыть"}
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                        {canManage && (
                          <td className="px-4 py-2">
                            <div className="flex gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => setCalEdit(c)}
                                aria-label="Изменить поверку"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-600"
                                onClick={() => setDeleteCalTarget(c)}
                                aria-label="Удалить поверку"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <DeviceFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        initial={{
          id: deviceId,
          name: device.name,
          serialNumber: device.serialNumber,
          model: device.model,
          manufacturer: device.manufacturer,
          type: device.type,
          manufactureYear: device.manufactureYear,
          criticality: device.criticality,
          blockedFromUse: device.blockedFromUse,
          warrantyUntil: device.warrantyUntil,
          firmwareVersion: device.firmwareVersion,
          storageConditionsNote: device.storageConditionsNote,
          status: device.status,
          companyId: device.companyId,
        }}
        companies={companies}
        userHasCompany={userHasCompany}
      />
      <CalibrationFormDialog
        open={calOpen}
        onOpenChange={setCalOpen}
        mode="create"
        deviceId={deviceId}
        deviceLabel={`${device.name} (${device.serialNumber})`}
      />
      <CalibrationFormDialog
        open={!!calEdit}
        onOpenChange={(v) => !v && setCalEdit(null)}
        mode="edit"
        deviceId={deviceId}
        deviceLabel={`${device.name} (${device.serialNumber})`}
        initial={
          calEdit
            ? {
                id: calEdit.id,
                date: calEdit.date,
                expiryDate: calEdit.expiryDate,
                certificateNumber: calEdit.certificateNumber,
                fileUrl: calEdit.fileUrl,
              }
            : null
        }
      />
      <IssueDeviceAssignmentDialog
        open={issueOpen}
        onOpenChange={setIssueOpen}
        fixedDeviceId={deviceId}
        engineers={pickEngineers}
        devices={[]}
      />
      <ConfirmDialog
        open={!!deleteCalTarget}
        onOpenChange={(open) => !open && setDeleteCalTarget(null)}
        title="Удалить запись о поверке?"
        description="Запись будет удалена из истории поверок без возможности восстановления."
        confirmLabel="Удалить запись"
        onConfirm={() => (deleteCalTarget ? onDeleteCal(deleteCalTarget) : Promise.resolve())}
      />
      <ConfirmDialog
        open={!!returnTarget}
        onOpenChange={(open) => !open && setReturnTarget(null)}
        title="Подтвердить возврат?"
        description="Система зафиксирует возврат средства измерения и обновит журнал операций."
        confirmLabel="Зафиксировать возврат"
        onConfirm={() => (returnTarget ? onReturn(returnTarget) : Promise.resolve())}
      />
    </>
  );
}
