"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CertificateFormDialog } from "@/components/catalog/certificate-form-dialog";
import { IssueDeviceAssignmentDialog } from "@/components/catalog/issue-device-assignment-dialog";
import { deleteCertificate } from "@/lib/server/certificate-actions";
import { returnDeviceAssignment } from "@/lib/server/device-assignment-actions";
import { toast } from "@/hooks/use-toast";
import { certificateStatusLabel } from "@/lib/labels";
import { Plus, Pencil, Trash2, PackagePlus, Undo2 } from "lucide-react";
import type { CertificateStatus } from "@prisma/client";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { isCalibrationAttachmentUrl, isLikelyPngAttachmentUrl } from "@/lib/utils";
import { QrCodeModal } from "@/components/catalog/qr-code-modal";
import { PhotoUpload } from "@/components/catalog/photo-upload";

export type EngineerCertRow = {
  id: string;
  type: string;
  number: string;
  issueDate: string;
  expiryDate: string;
  fileUrl: string;
  status: CertificateStatus;
};

export type EngineerDeviceAssignmentRow = {
  id: string;
  deviceId: string;
  deviceName: string;
  serialNumber: string;
  issuedAt: string;
  returnedAt: string | null;
  comment: string | null;
};

type Props = {
  engineerId: string;
  engineer: {
    fullName: string;
    position: string | null;
    email: string | null;
    phone: string | null;
    photoUrl?: string | null;
    company: { name: string } | null;
    linkedUser: { email: string | null; name: string | null } | null;
  };
  certificates: EngineerCertRow[];
  deviceAssignments: EngineerDeviceAssignmentRow[];
  pickDevices: { id: string; name: string; serialNumber: string }[];
  linkedLabs: { id: string; name: string }[];
  canManage: boolean;
};

export function EngineerDetailClient({
  engineerId,
  engineer,
  certificates,
  deviceAssignments,
  pickDevices,
  linkedLabs,
  canManage,
}: Props) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [editInitial, setEditInitial] = useState<EngineerCertRow | null>(null);
  const [issueDeviceOpen, setIssueDeviceOpen] = useState(false);
  const [returnTarget, setReturnTarget] = useState<string | null>(null);
  const [deleteCertTarget, setDeleteCertTarget] = useState<EngineerCertRow | null>(null);

  const onHand = deviceAssignments.filter((a) => !a.returnedAt);

  async function onReturnAssignment(assignmentId: string) {
    const res = await returnDeviceAssignment(assignmentId);
    if (res.ok) {
      toast({ title: "Возврат зафиксирован" });
      setReturnTarget(null);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  async function onDeleteCert(cert: EngineerCertRow) {
    const res = await deleteCertificate(cert.id, engineerId);
    if (res.ok) {
      toast({ title: "Удалено" });
      setDeleteCertTarget(null);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          {canManage && (
            <PhotoUpload
              entityType="engineer"
              entityId={engineerId}
              currentPhotoUrl={engineer.photoUrl}
              initials={engineer.fullName.slice(0, 2).toUpperCase()}
              gradientClass="from-blue-500 to-indigo-700"
              size={72}
            />
          )}
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-slate-900">{engineer.fullName}</h1>
            {engineer.company && <p className="text-slate-500 mt-1">{engineer.company.name}</p>}
            {engineer.linkedUser?.email && (
              <p className="text-sm text-violet-700 mt-2">
                Учётная запись:{" "}
                {engineer.linkedUser.name ? `${engineer.linkedUser.name} · ` : ""}
                <span className="font-mono text-xs">{engineer.linkedUser.email}</span>
              </p>
            )}
          </div>
          <QrCodeModal entityId={engineerId} entityName={engineer.fullName} entityType="engineer" />
        </div>

        <Card className="shadow-sm border-slate-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Контакты</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 space-y-1">
            {engineer.position && <p>Должность: {engineer.position}</p>}
            {engineer.email && <p>Email: {engineer.email}</p>}
            {engineer.phone && <p>Тел.: {engineer.phone}</p>}
            {!engineer.position && !engineer.email && !engineer.phone && (
              <p className="text-slate-400">Нет данных</p>
            )}
          </CardContent>
        </Card>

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

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">СИ на руках</h2>
          {canManage && pickDevices.length > 0 && (
            <Button size="sm" variant="outline" className="gap-1" onClick={() => setIssueDeviceOpen(true)}>
              <PackagePlus className="h-4 w-4" />
              Выдать СИ
            </Button>
          )}
        </div>
        {onHand.length > 0 && (
          <ul className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 space-y-1 list-disc list-inside">
            {onHand.map((a) => (
              <li key={a.id}>
                <Link href={`/devices/${a.deviceId}`} className="font-medium underline">
                  {a.deviceName}
                </Link>
                <span className="text-slate-600 font-mono text-xs ml-1">({a.serialNumber})</span>
              </li>
            ))}
          </ul>
        )}
        {deviceAssignments.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-slate-500">Нет записей о выдаче средств измерения</CardContent>
          </Card>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                    <th className="px-4 py-3 font-medium">СИ</th>
                    <th className="px-4 py-3 font-medium">Выдано</th>
                    <th className="px-4 py-3 font-medium">Возврат</th>
                    <th className="px-4 py-3 font-medium hidden md:table-cell">Комментарий</th>
                    {canManage && <th className="px-4 py-3 w-20 font-medium">Действия</th>}
                  </tr>
                </thead>
                <tbody>
                  {deviceAssignments.map((a) => (
                    <tr key={a.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <Link
                          href={`/devices/${a.deviceId}`}
                          className="font-medium text-blue-600 hover:underline"
                        >
                          {a.deviceName}
                        </Link>
                        <span className="block text-xs text-slate-500 font-mono">{a.serialNumber}</span>
                        {!a.returnedAt && (
                          <Badge variant="secondary" className="mt-1 text-xs">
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

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Удостоверения</h2>
          {canManage && (
            <Button size="sm" className="gap-1" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Добавить
            </Button>
          )}
        </div>

        {certificates.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-10 text-center text-slate-500">
              Нет удостоверений
            </CardContent>
          </Card>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                    <th className="px-4 py-3 font-medium">Тип / номер</th>
                    <th className="px-4 py-3 font-medium">Выдано</th>
                    <th className="px-4 py-3 font-medium">Действует до</th>
                    <th className="px-4 py-3 font-medium">Статус</th>
                    <th className="px-4 py-3 font-medium">Файл</th>
                    {canManage && <th className="px-4 py-3 font-medium w-24">Действия</th>}
                  </tr>
                </thead>
                <tbody>
                  {certificates.map((c) => (
                    <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-900">{c.type}</span>
                        <span className="block text-xs text-slate-500 font-mono">{c.number}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {format(new Date(c.issueDate), "d MMM yyyy", { locale: ru })}
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {format(new Date(c.expiryDate), "d MMM yyyy", { locale: ru })}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{certificateStatusLabel[c.status]}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        {isCalibrationAttachmentUrl(c.fileUrl) ? (
                          <a
                            href={c.fileUrl}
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
                              onClick={() => setEditInitial(c)}
                              aria-label="Изменить"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-600"
                              onClick={() => setDeleteCertTarget(c)}
                              aria-label="Удалить"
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

      <CertificateFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        engineerId={engineerId}
        initial={null}
      />
      <CertificateFormDialog
        open={!!editInitial}
        onOpenChange={(v) => !v && setEditInitial(null)}
        mode="edit"
        engineerId={engineerId}
        initial={editInitial}
      />
      <IssueDeviceAssignmentDialog
        open={issueDeviceOpen}
        onOpenChange={setIssueDeviceOpen}
        fixedEngineerId={engineerId}
        engineers={[]}
        devices={pickDevices}
      />
      <ConfirmDialog
        open={!!returnTarget}
        onOpenChange={(open) => !open && setReturnTarget(null)}
        title="Подтвердить возврат?"
        description="Система зафиксирует возврат средства измерения и обновит историю выдач."
        confirmLabel="Зафиксировать возврат"
        onConfirm={() => (returnTarget ? onReturnAssignment(returnTarget) : Promise.resolve())}
      />
      <ConfirmDialog
        open={!!deleteCertTarget}
        onOpenChange={(open) => !open && setDeleteCertTarget(null)}
        title="Удалить удостоверение?"
        description="Запись об удостоверении будет удалена из карточки специалиста."
        confirmLabel="Удалить удостоверение"
        onConfirm={() => (deleteCertTarget ? onDeleteCert(deleteCertTarget) : Promise.resolve())}
      />
    </>
  );
}
