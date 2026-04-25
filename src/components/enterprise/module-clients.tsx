"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { toast } from "@/hooks/use-toast";
import {
  createCapaCase,
  deleteCapaCase,
  updateCapaStatus,
  createInternalAudit,
  deleteInternalAudit,
  createControlledDocument,
  deleteControlledDocument,
  createSupplier,
  deleteSupplier,
  createRiskEntry,
  deleteRiskEntry,
  createScheduledEvent,
  deleteScheduledEvent,
  toggleScheduledEvent,
  createEquipmentTicket,
  deleteEquipmentTicket,
  updateEquipmentTicketStatus,
  createEngineerCompetency,
  deleteEngineerCompetency,
  createTrainingRecord,
  deleteTrainingRecord,
  createLabEnvironmentalLog,
  deleteLabEnvironmentalLog,
  createInstrumentReservation,
  deleteInstrumentReservation,
  createLabMethod,
  deleteLabMethod,
} from "@/lib/server/enterprise-actions";
import {
  capaStatusLabel,
  auditStatusLabel,
  ticketStatusLabel,
  docStatusLabel,
  riskSeverityLabel,
  competencyLevelLabel,
} from "@/lib/labels";
import type {
  CapaStatus,
  EquipmentTicketStatus,
  InternalAuditStatus,
} from "@prisma/client";
import { ConfirmDialog } from "@/components/app/confirm-dialog";

type Co = { id: string; name: string };

function CompanyPick({
  show,
  companies,
  value,
  onChange,
}: {
  show: boolean;
  companies: Co[];
  value: string;
  onChange: (v: string) => void;
}) {
  if (!show) return null;
  return (
    <div className="space-y-1.5">
      <Label>Компания</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Выберите компанию" />
        </SelectTrigger>
        <SelectContent>
          {companies.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/* ——— CAPA ——— */
export function CapaModuleClient({
  rows,
  canManage,
  companies,
  userHasCompany,
}: {
  rows: { id: string; title: string; status: CapaStatus; openedAt: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [del, setDel] = useState<string | null>(null);
  const showCo = !userHasCompany && companies.length > 0;

  async function submit() {
    if (showCo && !companyId) {
      toast({ title: "Выберите компанию", variant: "destructive" });
      return;
    }
    const res = await createCapaCase({
      companyId: showCo ? companyId : undefined,
      title,
      description: desc,
    });
    if (res.ok) {
      toast({ title: "Запись добавлена" });
      setOpen(false);
      setTitle("");
      setDesc("");
      router.refresh();
    } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
  }

  async function setStatus(id: string, status: CapaStatus) {
    const res = await updateCapaStatus({ id, status });
    if (res.ok) router.refresh();
    else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
  }

  return (
    <div className="space-y-4">
      {canManage && (
        <Button size="sm" onClick={() => setOpen(true)}>
          Новая запись CAPA
        </Button>
      )}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden text-sm">
        <table className="w-full">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-3 py-2">Заголовок</th>
              <th className="px-3 py-2">Статус</th>
              <th className="px-3 py-2">Открыто</th>
              {canManage && <th className="px-3 py-2 w-40">Действия</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="px-3 py-2 font-medium">{r.title}</td>
                <td className="px-3 py-2">{capaStatusLabel[r.status]}</td>
                <td className="px-3 py-2 text-slate-500">{r.openedAt.slice(0, 10)}</td>
                {canManage && (
                  <td className="px-3 py-2 space-x-1">
                    <Select
                      value={r.status}
                      onValueChange={(v) => setStatus(r.id, v as CapaStatus)}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(capaStatusLabel) as CapaStatus[]).map((k) => (
                          <SelectItem key={k} value={k}>
                            {capaStatusLabel[k]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDel(r.id)}>
                      Удалить
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>CAPA / несоответствие</DialogTitle>
          </DialogHeader>
          <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
          <div className="space-y-1.5">
            <Label>Заголовок</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Описание</Label>
            <Input value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button onClick={submit}>Создать</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title="Удалить запись?"
        description="Действие необратимо."
        confirmLabel="Удалить"
        onConfirm={async () => {
          if (!del) return;
          const res = await deleteCapaCase(del);
          if (res.ok) {
            toast({ title: "Удалено" });
            setDel(null);
            router.refresh();
          } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
        }}
      />
    </div>
  );
}

/* ——— Audits ——— */
export function AuditsModuleClient({
  rows,
  labs,
  canManage,
  companies,
  userHasCompany,
}: {
  rows: {
    id: string;
    title: string;
    auditDate: string;
    status: InternalAuditStatus;
    laboratory: { name: string } | null;
  }[];
  labs: { id: string; name: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [labId, setLabId] = useState("");
  const [date, setDate] = useState("");
  const [findings, setFindings] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [del, setDel] = useState<string | null>(null);
  const showCo = !userHasCompany && companies.length > 0;

  async function submit() {
    if (showCo && !companyId) {
      toast({ title: "Выберите компанию", variant: "destructive" });
      return;
    }
    const res = await createInternalAudit({
      companyId: showCo ? companyId : undefined,
      laboratoryId: labId || undefined,
      title,
      auditDate: date || new Date().toISOString().slice(0, 10),
      findings,
    });
    if (res.ok) {
      toast({ title: "Добавлено" });
      setOpen(false);
      router.refresh();
    } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
  }

  return (
    <div className="space-y-4">
      {canManage && (
        <Button size="sm" onClick={() => setOpen(true)}>
          Запланировать аудит
        </Button>
      )}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden text-sm">
        <table className="w-full">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-3 py-2">Название</th>
              <th className="px-3 py-2">Дата</th>
              <th className="px-3 py-2">Лаборатория</th>
              <th className="px-3 py-2">Статус</th>
              {canManage && <th className="px-3 py-2" />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="px-3 py-2 font-medium">{r.title}</td>
                <td className="px-3 py-2">{r.auditDate.slice(0, 10)}</td>
                <td className="px-3 py-2">{r.laboratory?.name ?? "—"}</td>
                <td className="px-3 py-2">{auditStatusLabel[r.status]}</td>
                {canManage && (
                  <td className="px-3 py-2">
                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDel(r.id)}>
                      Удалить
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Внутренний аудит</DialogTitle>
          </DialogHeader>
          <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
          <div className="space-y-1.5">
            <Label>Лаборатория (необязательно)</Label>
            <Select value={labId || "__none__"} onValueChange={(v) => setLabId(v === "__none__" ? "" : v)}>
              <SelectTrigger>
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">—</SelectItem>
                {labs.map((l) => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Название</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Дата аудита</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Замечания (черновик)</Label>
            <Input value={findings} onChange={(e) => setFindings(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button onClick={submit}>Создать</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title="Удалить аудит?"
        description="Запись внутреннего аудита будет удалена без восстановления."
        confirmLabel="Удалить"
        onConfirm={async () => {
          if (!del) return;
          const res = await deleteInternalAudit(del);
          if (res.ok) {
            setDel(null);
            router.refresh();
          } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
        }}
      />
    </div>
  );
}

/* ——— Documents ——— */
export function DocumentsModuleClient({
  rows,
  canManage,
  companies,
  userHasCompany,
}: {
  rows: { id: string; title: string; docCode: string; version: string; status: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [ver, setVer] = useState("1.0");
  const [companyId, setCompanyId] = useState("");
  const [del, setDel] = useState<string | null>(null);
  const showCo = !userHasCompany && companies.length > 0;

  return (
    <div className="space-y-4">
      {canManage && (
        <Button size="sm" onClick={() => setOpen(true)}>
          Новый документ
        </Button>
      )}
      <div className="rounded-xl border border-slate-200 bg-white text-sm">
        <table className="w-full">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-3 py-2">Код</th>
              <th className="px-3 py-2">Название</th>
              <th className="px-3 py-2">Версия</th>
              <th className="px-3 py-2">Статус</th>
              {canManage && <th className="px-3 py-2" />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="px-3 py-2 font-mono text-xs">{r.docCode || "—"}</td>
                <td className="px-3 py-2 font-medium">{r.title}</td>
                <td className="px-3 py-2">{r.version}</td>
                <td className="px-3 py-2">{docStatusLabel[r.status as keyof typeof docStatusLabel] ?? r.status}</td>
                {canManage && (
                  <td className="px-3 py-2">
                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDel(r.id)}>
                      Удалить
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Управляемый документ</DialogTitle>
          </DialogHeader>
          <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
          <div className="space-y-1.5">
            <Label>Название</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Код</Label>
            <Input value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Версия</Label>
            <Input value={ver} onChange={(e) => setVer(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={async () => {
                if (showCo && !companyId) {
                  toast({ title: "Выберите компанию", variant: "destructive" });
                  return;
                }
                const res = await createControlledDocument({
                  companyId: showCo ? companyId : undefined,
                  title,
                  docCode: code,
                  version: ver,
                  status: "DRAFT",
                });
                if (res.ok) {
                  setOpen(false);
                  router.refresh();
                } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
              }}
            >
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title="Удалить документ?"
        description="Карточка управляемого документа будет удалена из реестра."
        confirmLabel="Удалить"
        onConfirm={async () => {
          if (!del) return;
          const res = await deleteControlledDocument(del);
          if (res.ok) {
            setDel(null);
            router.refresh();
          } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
        }}
      />
    </div>
  );
}

/* ——— Suppliers ——— */
export function SuppliersModuleClient({
  rows,
  canManage,
  companies,
  userHasCompany,
}: {
  rows: { id: string; name: string; serviceType: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [stype, setStype] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [del, setDel] = useState<string | null>(null);
  const showCo = !userHasCompany && companies.length > 0;

  return (
    <div className="space-y-4">
      {canManage && <Button onClick={() => setOpen(true)}>Поставщик</Button>}
      <div className="rounded-xl border bg-white text-sm">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-2 text-left">Название</th>
              <th className="px-3 py-2 text-left">Услуги</th>
              {canManage && <th className="px-3 py-2" />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2 font-medium">{r.name}</td>
                <td className="px-3 py-2">{r.serviceType}</td>
                {canManage && (
                  <td className="px-3 py-2">
                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDel(r.id)}>
                      Удалить
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Поставщик / подрядчик</DialogTitle>
          </DialogHeader>
          <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
          <Label>Название</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
          <Label>Тип услуг</Label>
          <Input value={stype} onChange={(e) => setStype(e.target.value)} placeholder="Калибровка, поверка…" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={async () => {
                if (showCo && !companyId) {
                  toast({ title: "Компания", variant: "destructive" });
                  return;
                }
                const res = await createSupplier({
                  companyId: showCo ? companyId : undefined,
                  name,
                  serviceType: stype,
                });
                if (res.ok) {
                  setOpen(false);
                  router.refresh();
                } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
              }}
            >
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title="Удалить поставщика?"
        description="Карточка поставщика или подрядчика будет удалена."
        confirmLabel="Удалить"
        onConfirm={async () => {
          if (!del) return;
          const res = await deleteSupplier(del);
          if (res.ok) {
            setDel(null);
            router.refresh();
          } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
        }}
      />
    </div>
  );
}

/* ——— Risks ——— */
export function RisksModuleClient({
  rows,
  labs,
  devices,
  canManage,
  companies,
  userHasCompany,
}: {
  rows: {
    id: string;
    title: string;
    severity: string;
    status: string;
    laboratory: { name: string } | null;
    device: { name: string; serialNumber: string } | null;
  }[];
  labs: { id: string; name: string }[];
  devices: { id: string; label: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [sev, setSev] = useState("MEDIUM");
  const [labId, setLabId] = useState("");
  const [devId, setDevId] = useState("");
  const [mit, setMit] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [del, setDel] = useState<string | null>(null);
  const showCo = !userHasCompany && companies.length > 0;

  return (
    <div className="space-y-4">
      {canManage && <Button onClick={() => setOpen(true)}>Риск</Button>}
      <div className="rounded-xl border bg-white text-sm">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-2 text-left">Риск</th>
              <th className="px-3 py-2 text-left">Важность</th>
              <th className="px-3 py-2 text-left">Связь</th>
              {canManage && <th className="px-3 py-2" />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2 font-medium">{r.title}</td>
                <td className="px-3 py-2">{riskSeverityLabel[r.severity as keyof typeof riskSeverityLabel] ?? r.severity}</td>
                <td className="px-3 py-2 text-slate-600">
                  {r.laboratory?.name && <span className="block">Лаб: {r.laboratory.name}</span>}
                  {r.device && (
                    <span className="block text-xs">
                      СИ: {r.device.name} ({r.device.serialNumber})
                    </span>
                  )}
                  {!r.laboratory && !r.device && "—"}
                </td>
                {canManage && (
                  <td className="px-3 py-2">
                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDel(r.id)}>
                      Удалить
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Реестр рисков</DialogTitle>
          </DialogHeader>
          <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
          <Label>Описание риска</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          <Label>Важность</Label>
          <Select value={sev} onValueChange={setSev}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const).map((k) => (
                <SelectItem key={k} value={k}>
                  {riskSeverityLabel[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label>Лаборатория</Label>
          <Select value={labId || "__n__"} onValueChange={(v) => setLabId(v === "__n__" ? "" : v)}>
            <SelectTrigger>
              <SelectValue placeholder="—" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__n__">—</SelectItem>
              {labs.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label>Средство измерения</Label>
          <Select value={devId || "__n__"} onValueChange={(v) => setDevId(v === "__n__" ? "" : v)}>
            <SelectTrigger>
              <SelectValue placeholder="—" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__n__">—</SelectItem>
              {devices.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label>Меры (черновик)</Label>
          <Input value={mit} onChange={(e) => setMit(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={async () => {
                if (showCo && !companyId) {
                  toast({ title: "Компания", variant: "destructive" });
                  return;
                }
                const res = await createRiskEntry({
                  companyId: showCo ? companyId : undefined,
                  title,
                  severity: sev as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
                  mitigation: mit,
                  laboratoryId: labId || undefined,
                  deviceId: devId || undefined,
                });
                if (res.ok) {
                  setOpen(false);
                  router.refresh();
                } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
              }}
            >
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title="Удалить риск?"
        description="Запись будет удалена из реестра рисков."
        confirmLabel="Удалить"
        onConfirm={async () => {
          if (!del) return;
          const res = await deleteRiskEntry(del);
          if (res.ok) {
            setDel(null);
            router.refresh();
          } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
        }}
      />
    </div>
  );
}

/* ——— Schedule ——— */
export function ScheduleModuleClient({
  rows,
  canManage,
  companies,
  userHasCompany,
}: {
  rows: { id: string; title: string; dueDate: string; isDone: boolean; eventType: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [etype, setEtype] = useState("");
  const [companyId, setCompanyId] = useState("");
  const showCo = !userHasCompany && companies.length > 0;

  return (
    <div className="space-y-4">
      {canManage && <Button onClick={() => setOpen(true)}>Событие</Button>}
      <div className="rounded-xl border bg-white text-sm">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-2 text-left">Срок</th>
              <th className="px-3 py-2 text-left">Задача</th>
              <th className="px-3 py-2 text-left">Тип</th>
              <th className="px-3 py-2 text-left">Готово</th>
              {canManage && <th className="px-3 py-2" />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2">{r.dueDate.slice(0, 10)}</td>
                <td className="px-3 py-2 font-medium">{r.title}</td>
                <td className="px-3 py-2 text-slate-600">{r.eventType || "—"}</td>
                <td className="px-3 py-2">
                  {canManage ? (
                    <input
                      type="checkbox"
                      checked={r.isDone}
                      onChange={async (e) => {
                        const res = await toggleScheduledEvent(r.id, e.target.checked);
                        if (res.ok) router.refresh();
                      }}
                    />
                  ) : r.isDone ? (
                    "Да"
                  ) : (
                    "Нет"
                  )}
                </td>
                {canManage && (
                  <td className="px-3 py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600"
                      onClick={async () => {
                        const res = await deleteScheduledEvent(r.id);
                        if (res.ok) router.refresh();
                      }}
                    >
                      Удалить
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Плановое событие</DialogTitle>
          </DialogHeader>
          <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
          <Label>Заголовок</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          <Label>Срок</Label>
          <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          <Label>Тип (поверка, обучение…)</Label>
          <Input value={etype} onChange={(e) => setEtype(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={async () => {
                if (showCo && !companyId) {
                  toast({ title: "Компания", variant: "destructive" });
                  return;
                }
                const res = await createScheduledEvent({
                  companyId: showCo ? companyId : undefined,
                  title,
                  dueDate: due || new Date().toISOString().slice(0, 10),
                  eventType: etype,
                });
                if (res.ok) {
                  setOpen(false);
                  router.refresh();
                } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
              }}
            >
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ——— Tickets ——— */
export function TicketsModuleClient({
  rows,
  devices,
  canManage,
  companies,
  userHasCompany,
}: {
  rows: {
    id: string;
    title: string;
    status: EquipmentTicketStatus;
    device: { name: string; serialNumber: string };
  }[];
  devices: { id: string; label: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [companyId, setCompanyId] = useState("");
  const showCo = !userHasCompany && companies.length > 0;

  return (
    <div className="space-y-4">
      {canManage && <Button onClick={() => setOpen(true)}>Заявка на ремонт / неисправность</Button>}
      <p className="text-sm text-slate-600">
        Журнал обращений по СИ. Связан с разделом{" "}
        <Link href="/devices" className="text-blue-600 hover:underline">
          Средства измерения
        </Link>
        .
      </p>
      <div className="rounded-xl border bg-white text-sm">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-2 text-left">СИ</th>
              <th className="px-3 py-2 text-left">Тема</th>
              <th className="px-3 py-2 text-left">Статус</th>
              {canManage && <th className="px-3 py-2" />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2">
                  {r.device.name}{" "}
                  <span className="text-xs text-slate-500 font-mono">{r.device.serialNumber}</span>
                </td>
                <td className="px-3 py-2 font-medium">{r.title}</td>
                <td className="px-3 py-2">
                  {canManage ? (
                    <Select
                      value={r.status}
                      onValueChange={async (v) => {
                        const res = await updateEquipmentTicketStatus({ id: r.id, status: v as EquipmentTicketStatus });
                        if (res.ok) router.refresh();
                      }}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(ticketStatusLabel) as EquipmentTicketStatus[]).map((k) => (
                          <SelectItem key={k} value={k}>
                            {ticketStatusLabel[k]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    ticketStatusLabel[r.status]
                  )}
                </td>
                {canManage && (
                  <td className="px-3 py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600"
                      onClick={async () => {
                        const res = await deleteEquipmentTicket(r.id);
                        if (res.ok) router.refresh();
                      }}
                    >
                      Удалить
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Заявка по СИ</DialogTitle>
          </DialogHeader>
          <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
          <Label>Средство измерения</Label>
          <Select value={deviceId} onValueChange={setDeviceId}>
            <SelectTrigger>
              <SelectValue placeholder="Выберите" />
            </SelectTrigger>
            <SelectContent>
              {devices.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label>Кратко о проблеме</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={async () => {
                if (showCo && !companyId) {
                  toast({ title: "Компания", variant: "destructive" });
                  return;
                }
                if (!deviceId) {
                  toast({ title: "Выберите СИ", variant: "destructive" });
                  return;
                }
                const res = await createEquipmentTicket({
                  companyId: showCo ? companyId : undefined,
                  deviceId,
                  title,
                });
                if (res.ok) {
                  setOpen(false);
                  router.refresh();
                } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
              }}
            >
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ——— Reservations ——— */
export function ReservationsModuleClient({
  rows,
  devices,
  engineers,
  canManage,
  companies,
  userHasCompany,
}: {
  rows: {
    id: string;
    startAt: string;
    endAt: string;
    purpose: string;
    device: { name: string };
    engineer: { fullName: string } | null;
  }[];
  devices: { id: string; label: string }[];
  engineers: { id: string; fullName: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deviceId, setDeviceId] = useState("");
  const [engId, setEngId] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [purpose, setPurpose] = useState("");
  const [companyId, setCompanyId] = useState("");
  const showCo = !userHasCompany && companies.length > 0;

  return (
    <div className="space-y-4">
      {canManage && <Button onClick={() => setOpen(true)}>Бронь СИ</Button>}
      <div className="rounded-xl border bg-white text-sm">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-2 text-left">СИ</th>
              <th className="px-3 py-2 text-left">Период</th>
              <th className="px-3 py-2 text-left">Кто</th>
              {canManage && <th className="px-3 py-2" />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2 font-medium">{r.device.name}</td>
                <td className="px-3 py-2 text-xs">
                  {r.startAt.slice(0, 16)} — {r.endAt.slice(0, 16)}
                </td>
                <td className="px-3 py-2">{r.engineer?.fullName ?? "—"}</td>
                {canManage && (
                  <td className="px-3 py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600"
                      onClick={async () => {
                        const res = await deleteInstrumentReservation(r.id);
                        if (res.ok) router.refresh();
                      }}
                    >
                      Удалить
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Резервирование прибора</DialogTitle>
          </DialogHeader>
          <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
          <Label>СИ</Label>
          <Select value={deviceId} onValueChange={setDeviceId}>
            <SelectTrigger>
              <SelectValue placeholder="Выберите" />
            </SelectTrigger>
            <SelectContent>
              {devices.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label>Специалист (необязательно)</Label>
          <Select value={engId || "__n__"} onValueChange={(v) => setEngId(v === "__n__" ? "" : v)}>
            <SelectTrigger>
              <SelectValue placeholder="—" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__n__">—</SelectItem>
              {engineers.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.fullName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label>Начало</Label>
          <Input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
          <Label>Окончание</Label>
          <Input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
          <Label>Цель</Label>
          <Input value={purpose} onChange={(e) => setPurpose(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={async () => {
                if (showCo && !companyId) {
                  toast({ title: "Компания", variant: "destructive" });
                  return;
                }
                const res = await createInstrumentReservation({
                  companyId: showCo ? companyId : undefined,
                  deviceId,
                  engineerId: engId || undefined,
                  startAt: new Date(start).toISOString(),
                  endAt: new Date(end).toISOString(),
                  purpose,
                });
                if (res.ok) {
                  setOpen(false);
                  router.refresh();
                } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
              }}
            >
              Забронировать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ——— Personnel dev ——— */
export function PersonnelDevModuleClient({
  competencies,
  trainings,
  engineers,
  canManage,
  companies,
  userHasCompany,
}: {
  competencies: {
    id: string;
    skillLabel: string;
    level: string;
    validUntil: string | null;
    engineer: { fullName: string };
  }[];
  trainings: {
    id: string;
    title: string;
    completedAt: string;
    expiresAt: string | null;
    engineer: { fullName: string };
  }[];
  engineers: { id: string; fullName: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"c" | "t">("c");
  const [openC, setOpenC] = useState(false);
  const [openT, setOpenT] = useState(false);
  const [engId, setEngId] = useState("");
  const [skill, setSkill] = useState("");
  const [level, setLevel] = useState("TRAINED");
  const [valid, setValid] = useState("");
  const [tTitle, setTTitle] = useState("");
  const [tProv, setTProv] = useState("");
  const [tDone, setTDone] = useState("");
  const [tExp, setTExp] = useState("");
  const [companyId, setCompanyId] = useState("");
  const showCo = !userHasCompany && companies.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button variant={tab === "c" ? "default" : "outline"} size="sm" onClick={() => setTab("c")}>
          Компетенции
        </Button>
        <Button variant={tab === "t" ? "default" : "outline"} size="sm" onClick={() => setTab("t")}>
          Обучение
        </Button>
      </div>
      {tab === "c" && (
        <>
          {canManage && <Button onClick={() => setOpenC(true)}>Компетенция</Button>}
          <table className="w-full text-sm rounded-xl border bg-white">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left">Специалист</th>
                <th className="px-3 py-2 text-left">Навык / метод</th>
                <th className="px-3 py-2 text-left">Уровень</th>
                {canManage && <th className="px-3 py-2" />}
              </tr>
            </thead>
            <tbody>
              {competencies.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="px-3 py-2">{r.engineer.fullName}</td>
                  <td className="px-3 py-2">{r.skillLabel}</td>
                  <td className="px-3 py-2">
                    {competencyLevelLabel[r.level as keyof typeof competencyLevelLabel] ?? r.level}
                  </td>
                  {canManage && (
                    <td className="px-3 py-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600"
                        onClick={async () => {
                          const res = await deleteEngineerCompetency(r.id);
                          if (res.ok) router.refresh();
                        }}
                      >
                        Удалить
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <Dialog open={openC} onOpenChange={setOpenC}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Компетенция</DialogTitle>
              </DialogHeader>
              <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
              <Label>Специалист</Label>
              <Select value={engId} onValueChange={setEngId}>
                <SelectTrigger>
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  {engineers.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Label>Навык или метод</Label>
              <Input value={skill} onChange={(e) => setSkill(e.target.value)} />
              <Label>Уровень</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["TRAINED", "AUTHORIZED", "EXPERT"] as const).map((k) => (
                    <SelectItem key={k} value={k}>
                      {competencyLevelLabel[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Label>Действительно до (необязательно)</Label>
              <Input type="date" value={valid} onChange={(e) => setValid(e.target.value)} />
              <DialogFooter>
                <Button
                  onClick={async () => {
                    if (showCo && !companyId) {
                      toast({ title: "Компания", variant: "destructive" });
                      return;
                    }
                    const res = await createEngineerCompetency({
                      companyId: showCo ? companyId : undefined,
                      engineerId: engId,
                      skillLabel: skill,
                      level: level as "TRAINED" | "AUTHORIZED" | "EXPERT",
                      validUntil: valid || undefined,
                    });
                    if (res.ok) {
                      setOpenC(false);
                      router.refresh();
                    } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
                  }}
                >
                  Сохранить
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
      {tab === "t" && (
        <>
          {canManage && <Button onClick={() => setOpenT(true)}>Запись об обучении</Button>}
          <table className="w-full text-sm rounded-xl border bg-white">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left">Специалист</th>
                <th className="px-3 py-2 text-left">Курс</th>
                <th className="px-3 py-2 text-left">Дата</th>
                {canManage && <th className="px-3 py-2" />}
              </tr>
            </thead>
            <tbody>
              {trainings.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="px-3 py-2">{r.engineer.fullName}</td>
                  <td className="px-3 py-2">{r.title}</td>
                  <td className="px-3 py-2">{r.completedAt.slice(0, 10)}</td>
                  {canManage && (
                    <td className="px-3 py-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600"
                        onClick={async () => {
                          const res = await deleteTrainingRecord(r.id);
                          if (res.ok) router.refresh();
                        }}
                      >
                        Удалить
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <Dialog open={openT} onOpenChange={setOpenT}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Обучение</DialogTitle>
              </DialogHeader>
              <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
              <Label>Специалист</Label>
              <Select value={engId} onValueChange={setEngId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {engineers.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Label>Название</Label>
              <Input value={tTitle} onChange={(e) => setTTitle(e.target.value)} />
              <Label>Провайдер</Label>
              <Input value={tProv} onChange={(e) => setTProv(e.target.value)} />
              <Label>Дата прохождения</Label>
              <Input type="date" value={tDone} onChange={(e) => setTDone(e.target.value)} />
              <Label>Срок действия (необязательно)</Label>
              <Input type="date" value={tExp} onChange={(e) => setTExp(e.target.value)} />
              <DialogFooter>
                <Button
                  onClick={async () => {
                    if (showCo && !companyId) {
                      toast({ title: "Компания", variant: "destructive" });
                      return;
                    }
                    const res = await createTrainingRecord({
                      companyId: showCo ? companyId : undefined,
                      engineerId: engId,
                      title: tTitle,
                      provider: tProv,
                      completedAt: tDone || new Date().toISOString().slice(0, 10),
                      expiresAt: tExp || undefined,
                    });
                    if (res.ok) {
                      setOpenT(false);
                      router.refresh();
                    } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
                  }}
                >
                  Сохранить
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}

/* ——— Lab methods ——— */
export function LabMethodsModuleClient({
  rows,
  labs,
  canManage,
  companies,
  userHasCompany,
}: {
  rows: { id: string; code: string; title: string; version: string; laboratory: { name: string } }[];
  labs: { id: string; name: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [labId, setLabId] = useState("");
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [ver, setVer] = useState("1.0");
  const [companyId, setCompanyId] = useState("");
  const showCo = !userHasCompany && companies.length > 0;

  return (
    <div className="space-y-4">
      {canManage && <Button onClick={() => setOpen(true)}>Методика</Button>}
      <table className="w-full text-sm border rounded-xl bg-white">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-3 py-2 text-left">Лаборатория</th>
            <th className="px-3 py-2 text-left">Код</th>
            <th className="px-3 py-2 text-left">Название</th>
            <th className="px-3 py-2 text-left">Вер.</th>
            {canManage && <th className="px-3 py-2" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t">
              <td className="px-3 py-2">{r.laboratory.name}</td>
              <td className="px-3 py-2 font-mono text-xs">{r.code || "—"}</td>
              <td className="px-3 py-2 font-medium">{r.title}</td>
              <td className="px-3 py-2">{r.version}</td>
              {canManage && (
                <td className="px-3 py-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600"
                    onClick={async () => {
                      const res = await deleteLabMethod(r.id);
                      if (res.ok) router.refresh();
                    }}
                  >
                    Удалить
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Методика лаборатории</DialogTitle>
          </DialogHeader>
          <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
          <Label>Лаборатория</Label>
          <Select value={labId} onValueChange={setLabId}>
            <SelectTrigger>
              <SelectValue placeholder="—" />
            </SelectTrigger>
            <SelectContent>
              {labs.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label>Код</Label>
          <Input value={code} onChange={(e) => setCode(e.target.value)} />
          <Label>Название</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          <Label>Версия</Label>
          <Input value={ver} onChange={(e) => setVer(e.target.value)} />
          <DialogFooter>
            <Button
              onClick={async () => {
                if (showCo && !companyId) {
                  toast({ title: "Компания", variant: "destructive" });
                  return;
                }
                const res = await createLabMethod({
                  companyId: showCo ? companyId : undefined,
                  laboratoryId: labId,
                  code,
                  title,
                  version: ver,
                });
                if (res.ok) {
                  setOpen(false);
                  router.refresh();
                } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
              }}
            >
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ——— Env logs ——— */
export function EnvLogsModuleClient({
  rows,
  labs,
  canManage,
  companies,
  userHasCompany,
}: {
  rows: {
    id: string;
    recordedAt: string;
    temperature: string;
    humidity: string;
    note: string;
    laboratory: { name: string };
  }[];
  labs: { id: string; name: string }[];
  canManage: boolean;
  companies: Co[];
  userHasCompany: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [labId, setLabId] = useState("");
  const [temp, setTemp] = useState("");
  const [hum, setHum] = useState("");
  const [note, setNote] = useState("");
  const [rec, setRec] = useState("");
  const [companyId, setCompanyId] = useState("");
  const showCo = !userHasCompany && companies.length > 0;

  return (
    <div className="space-y-4">
      {canManage && <Button onClick={() => setOpen(true)}>Запись среды</Button>}
      <table className="w-full text-sm border rounded-xl bg-white">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-3 py-2 text-left">Дата</th>
            <th className="px-3 py-2 text-left">Лаборатория</th>
            <th className="px-3 py-2 text-left">Т / Влажн.</th>
            <th className="px-3 py-2 text-left">Примечание</th>
            {canManage && <th className="px-3 py-2" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t">
              <td className="px-3 py-2">{r.recordedAt.slice(0, 16)}</td>
              <td className="px-3 py-2">{r.laboratory.name}</td>
              <td className="px-3 py-2 text-xs">
                {r.temperature || "—"} / {r.humidity || "—"}
              </td>
              <td className="px-3 py-2 text-slate-600">{r.note || "—"}</td>
              {canManage && (
                <td className="px-3 py-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600"
                    onClick={async () => {
                      const res = await deleteLabEnvironmentalLog(r.id);
                      if (res.ok) router.refresh();
                    }}
                  >
                    Удалить
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Условия среды</DialogTitle>
          </DialogHeader>
          <CompanyPick show={showCo} companies={companies} value={companyId} onChange={setCompanyId} />
          <Label>Лаборатория</Label>
          <Select value={labId} onValueChange={setLabId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {labs.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label>Дата/время замера</Label>
          <Input type="datetime-local" value={rec} onChange={(e) => setRec(e.target.value)} />
          <Label>Температура (текст)</Label>
          <Input value={temp} onChange={(e) => setTemp(e.target.value)} placeholder="23 ± 2 °C" />
          <Label>Влажность</Label>
          <Input value={hum} onChange={(e) => setHum(e.target.value)} />
          <Label>Примечание</Label>
          <Input value={note} onChange={(e) => setNote(e.target.value)} />
          <DialogFooter>
            <Button
              onClick={async () => {
                if (showCo && !companyId) {
                  toast({ title: "Компания", variant: "destructive" });
                  return;
                }
                const res = await createLabEnvironmentalLog({
                  companyId: showCo ? companyId : undefined,
                  laboratoryId: labId,
                  temperature: temp,
                  humidity: hum,
                  note,
                  recordedAt: rec ? new Date(rec).toISOString() : undefined,
                });
                if (res.ok) {
                  setOpen(false);
                  router.refresh();
                } else toast({ title: "Ошибка", description: res.error, variant: "destructive" });
              }}
            >
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
