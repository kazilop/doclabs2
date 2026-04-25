"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { labTypeLabel } from "@/lib/labels";
import {
  linkDeviceToLaboratory,
  linkEngineerToLaboratory,
  unlinkDeviceFromLaboratory,
  unlinkEngineerFromLaboratory,
} from "@/lib/server/laboratory-link-actions";
import { toast } from "@/hooks/use-toast";
import { Plus, Trash2, FileDown, FileText, Pencil, Circle } from "lucide-react";
import type { LaboratoryType } from "@prisma/client";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { QrCodeModal } from "@/components/catalog/qr-code-modal";

type DeviceAttached = { deviceId: string; name: string; serialNumber: string };
type EngineerAttached = { engineerId: string; fullName: string };
type PickRow = { id: string; name: string; serialNumber?: string };

type Props = {
  laboratoryId: string;
  lab: {
    name: string;
    type: LaboratoryType;
    customTypeName: string | null;
    location: string | null;
    accreditationExpiresAt?: string | null;
    company: { name: string } | null;
  };
  expiredDevicesCount?: number;
  expiringDevicesCount?: number;
  devices: DeviceAttached[];
  engineers: EngineerAttached[];
  availableDevices: PickRow[];
  availableEngineers: PickRow[];
  canManage: boolean;
};

export function LaboratoryDetailClient({
  laboratoryId,
  lab,
  devices,
  engineers,
  availableDevices,
  availableEngineers,
  canManage,
  expiredDevicesCount = 0,
  expiringDevicesCount = 0,
}: Props) {
  const router = useRouter();
  const [addDeviceOpen, setAddDeviceOpen] = useState(false);
  const [addEngOpen, setAddEngOpen] = useState(false);
  const [pickDeviceId, setPickDeviceId] = useState("");
  const [pickEngId, setPickEngId] = useState("");
  const [busy, setBusy] = useState(false);
  const [unlinkDeviceId, setUnlinkDeviceId] = useState<string | null>(null);
  const [unlinkEngineerId, setUnlinkEngineerId] = useState<string | null>(null);

  async function onLinkDevice() {
    if (!pickDeviceId) return;
    setBusy(true);
    const res = await linkDeviceToLaboratory(laboratoryId, pickDeviceId);
    setBusy(false);
    if (res.ok) {
      toast({ title: "Средство измерения закреплено" });
      setAddDeviceOpen(false);
      setPickDeviceId("");
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  async function onUnlinkDevice(deviceId: string) {
    const res = await unlinkDeviceFromLaboratory(laboratoryId, deviceId);
    if (res.ok) {
      toast({ title: "Отвязано" });
      setUnlinkDeviceId(null);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  async function onLinkEngineer() {
    if (!pickEngId) return;
    setBusy(true);
    const res = await linkEngineerToLaboratory(laboratoryId, pickEngId);
    setBusy(false);
    if (res.ok) {
      toast({ title: "Специалист закреплён" });
      setAddEngOpen(false);
      setPickEngId("");
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  async function onUnlinkEngineer(engineerId: string) {
    const res = await unlinkEngineerFromLaboratory(laboratoryId, engineerId);
    if (res.ok) {
      toast({ title: "Отвязано" });
      setUnlinkEngineerId(null);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{lab.name}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <Badge variant="secondary">{labTypeLabel[lab.type]}</Badge>
              {lab.company && <span className="text-sm text-slate-500">{lab.company.name}</span>}
              {/* Readiness traffic light */}
              {expiredDevicesCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 text-red-700 border border-red-200">
                  <Circle className="w-2.5 h-2.5 fill-red-500" />
                  Не готова к работе — {expiredDevicesCount} просрочено
                </span>
              ) : expiringDevicesCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                  <Circle className="w-2.5 h-2.5 fill-amber-400" />
                  Внимание — {expiringDevicesCount} истекает
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                  <Circle className="w-2.5 h-2.5 fill-emerald-500" />
                  Готова к работе
                </span>
              )}
            </div>
            {lab.accreditationExpiresAt && (
              <p className="text-xs text-slate-500 mt-2">
                Аккредитация действует до: <strong>{new Date(lab.accreditationExpiresAt).toLocaleDateString("ru-RU")}</strong>
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <QrCodeModal entityId={laboratoryId} entityName={lab.name} entityType="laboratory" />
            <Button variant="outline" size="sm" className="gap-1 shrink-0" asChild>
              <Link href={`/laboratories/${laboratoryId}/passport`}>
                <Pencil className="h-4 w-4" />
                Паспорт
              </Link>
            </Button>
            <Button variant="outline" size="sm" className="gap-1 shrink-0" asChild>
              <a href={`/api/laboratories/${laboratoryId}/pdf`} target="_blank" rel="noreferrer">
                <FileDown className="h-4 w-4" />
                Скачать PDF
              </a>
            </Button>
            <Button variant="outline" size="sm" className="gap-1 shrink-0" asChild>
              <a href={`/api/laboratories/${laboratoryId}/docx`} target="_blank" rel="noreferrer">
                <FileText className="h-4 w-4" />
                Скачать Word
              </a>
            </Button>
          </div>
        </div>

        <Card className="shadow-sm border-slate-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Сведения</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 space-y-1">
            {lab.location && <p>Адрес: {lab.location}</p>}
            {lab.customTypeName && <p>Тип (уточнение): {lab.customTypeName}</p>}
            {!lab.location && !lab.customTypeName && (
              <p className="text-slate-400">Нет дополнительных данных</p>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Средства измерения</h2>
          {canManage && availableDevices.length > 0 && (
            <Button size="sm" className="gap-1" onClick={() => setAddDeviceOpen(true)}>
              <Plus className="h-4 w-4" />
              Добавить СИ
            </Button>
          )}
        </div>
        {devices.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-slate-500">Нет закреплённых средств измерения</CardContent>
          </Card>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                    <th className="px-4 py-3 font-medium">Наименование</th>
                    <th className="px-4 py-3 font-medium">Серийный №</th>
                    {canManage && <th className="px-4 py-3 w-16" />}
                  </tr>
                </thead>
                <tbody>
                  {devices.map((d) => (
                    <tr key={d.deviceId} className="border-b border-slate-100 hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-medium">
                        <Link
                          href={`/devices/${d.deviceId}`}
                          className="text-slate-900 hover:underline"
                        >
                          {d.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{d.serialNumber}</td>
                      {canManage && (
                        <td className="px-4 py-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600"
                            onClick={() => setUnlinkDeviceId(d.deviceId)}
                            aria-label="Отвязать"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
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
          <h2 className="text-lg font-semibold text-slate-900">Специалисты</h2>
          {canManage && availableEngineers.length > 0 && (
            <Button size="sm" className="gap-1" onClick={() => setAddEngOpen(true)}>
              <Plus className="h-4 w-4" />
              Добавить специалиста
            </Button>
          )}
        </div>
        {engineers.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-slate-500">Нет закреплённых специалистов</CardContent>
          </Card>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                    <th className="px-4 py-3 font-medium">ФИО</th>
                    {canManage && <th className="px-4 py-3 w-16" />}
                  </tr>
                </thead>
                <tbody>
                  {engineers.map((e) => (
                    <tr key={e.engineerId} className="border-b border-slate-100 hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <Link
                          href={`/engineers/${e.engineerId}`}
                          className="font-medium text-blue-600 hover:underline"
                        >
                          {e.fullName}
                        </Link>
                      </td>
                      {canManage && (
                        <td className="px-4 py-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600"
                            onClick={() => setUnlinkEngineerId(e.engineerId)}
                            aria-label="Отвязать"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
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

      <Dialog open={addDeviceOpen} onOpenChange={setAddDeviceOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Закрепить средство измерения</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Средство измерения</Label>
            <Select value={pickDeviceId} onValueChange={setPickDeviceId}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите СИ" />
              </SelectTrigger>
              <SelectContent>
                {availableDevices.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name} ({d.serialNumber})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAddDeviceOpen(false)}>
              Отмена
            </Button>
            <Button type="button" disabled={!pickDeviceId || busy} onClick={onLinkDevice}>
              {busy ? "…" : "Добавить"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addEngOpen} onOpenChange={setAddEngOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Закрепить специалиста</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Специалист</Label>
            <Select value={pickEngId} onValueChange={setPickEngId}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите специалиста" />
              </SelectTrigger>
              <SelectContent>
                {availableEngineers.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAddEngOpen(false)}>
              Отмена
            </Button>
            <Button type="button" disabled={!pickEngId || busy} onClick={onLinkEngineer}>
              {busy ? "…" : "Добавить"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!unlinkDeviceId}
        onOpenChange={(open) => !open && setUnlinkDeviceId(null)}
        title="Отвязать средство измерения?"
        description="Средство измерения будет удалено из состава лаборатории, но останется в общем реестре."
        confirmLabel="Отвязать СИ"
        onConfirm={() => (unlinkDeviceId ? onUnlinkDevice(unlinkDeviceId) : Promise.resolve())}
      />
      <ConfirmDialog
        open={!!unlinkEngineerId}
        onOpenChange={(open) => !open && setUnlinkEngineerId(null)}
        title="Отвязать специалиста?"
        description="Специалист будет удалён из состава лаборатории, но останется в кадровом реестре."
        confirmLabel="Отвязать специалиста"
        onConfirm={() => (unlinkEngineerId ? onUnlinkEngineer(unlinkEngineerId) : Promise.resolve())}
      />
    </>
  );
}
