"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { userRoleLabel } from "@/lib/labels";
import { upsertCompanyAdmin, deleteCompanyAdmin } from "@/lib/server/admin-company-actions";
import { createUserAdmin, updateUserAdmin } from "@/lib/server/admin-user-actions";
import { toast } from "@/hooks/use-toast";
import { Plus, Pencil, Search, Trash2 } from "lucide-react";
import type { UserRole } from "@prisma/client";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { Badge } from "@/components/ui/badge";

export type AdminCompanyRow = {
  id: string;
  name: string;
  legalName: string | null;
  inn: string | null;
  kpp: string | null;
  ogrn: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  legalAddress: string | null;
  postalAddress: string | null;
  headName: string | null;
  headPosition: string | null;
  signatoryName: string | null;
  signatoryPosition: string | null;
  servicePlan: string;
  maxLaboratories: number;
  maxDevices: number;
  maxEngineers: number;
  enabledLabTypesCsv: string;
  updatedAt: string;
  _count: {
    users: number;
    devices: number;
    laboratories: number;
    engineers: number;
  };
};

export type AdminUserRow = {
  id: string;
  email: string | null;
  name: string | null;
  role: UserRole;
  companyId: string | null;
  isActive: boolean;
  company: { id: string; name: string } | null;
};

const ROLES: UserRole[] = ["SUPER_ADMIN", "COMPANY_ADMIN", "LAB_CHIEF", "ENGINEER"];

type Props = {
  companies: AdminCompanyRow[];
  users: AdminUserRow[];
};

const COMPANY_SERVICE_PLANS = [
  { value: "START", label: "START (стартовый)" },
  { value: "FREE", label: "Бесплатный" },
  { value: "BASIC", label: "Базовый" },
  { value: "PRO", label: "Профессиональный" },
  { value: "ENTERPRISE", label: "Корпоративный" },
] as const;

type CompanyServicePlan = (typeof COMPANY_SERVICE_PLANS)[number]["value"];

function normalizeServicePlan(raw: string | null | undefined): CompanyServicePlan {
  const normalized = (raw ?? "").trim().toUpperCase();
  const matched = COMPANY_SERVICE_PLANS.find((plan) => plan.value === normalized);
  return matched?.value ?? "START";
}

export function AdminPanelClient({ companies, users }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState("companies");
  const [companyQuery, setCompanyQuery] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminCompanyRow | null>(null);

  const [coOpen, setCoOpen] = useState(false);
  const [coEdit, setCoEdit] = useState<AdminCompanyRow | null>(null);
  const [coName, setCoName] = useState("");
  const [coLegal, setCoLegal] = useState("");
  const [coInn, setCoInn] = useState("");
  const [coKpp, setCoKpp] = useState("");
  const [coOgrn, setCoOgrn] = useState("");
  const [coEmail, setCoEmail] = useState("");
  const [coPhone, setCoPhone] = useState("");
  const [coWebsite, setCoWebsite] = useState("");
  const [coLegalAddress, setCoLegalAddress] = useState("");
  const [coPostalAddress, setCoPostalAddress] = useState("");
  const [coHeadName, setCoHeadName] = useState("");
  const [coHeadPosition, setCoHeadPosition] = useState("");
  const [coSignatoryName, setCoSignatoryName] = useState("");
  const [coSignatoryPosition, setCoSignatoryPosition] = useState("");
  const [coPlan, setCoPlan] = useState<CompanyServicePlan>("START");
  const [coMaxLab, setCoMaxLab] = useState("1");
  const [coMaxDev, setCoMaxDev] = useState("500");
  const [coMaxEng, setCoMaxEng] = useState("100");
  const [coLabTypes, setCoLabTypes] = useState("LNK");
  const [coBusy, setCoBusy] = useState(false);

  const [usOpen, setUsOpen] = useState(false);
  const [usMode, setUsMode] = useState<"create" | "edit">("create");
  const [usEditId, setUsEditId] = useState<string | null>(null);
  const [usEmail, setUsEmail] = useState("");
  const [usPassword, setUsPassword] = useState("");
  const [usName, setUsName] = useState("");
  const [usRole, setUsRole] = useState<UserRole>("ENGINEER");
  const [usCompanyId, setUsCompanyId] = useState("");
  const [usActive, setUsActive] = useState(true);
  const [usBusy, setUsBusy] = useState(false);

  const filteredCompanies = useMemo(() => {
    const normalizedQuery = companyQuery.trim().toLowerCase();
    return companies.filter((company) => {
      if (!normalizedQuery) return true;
      return [company.name, company.legalName, company.inn, company.kpp, company.ogrn, company.email, company.phone]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedQuery));
    });
  }, [companies, companyQuery]);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = userQuery.trim().toLowerCase();
    return users.filter((user) => {
      if (!normalizedQuery) return true;
      return [user.email, user.name, user.company?.name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedQuery));
    });
  }, [users, userQuery]);

  function applyCompanyForm(edit: AdminCompanyRow | null) {
    if (edit) {
      setCoName(edit.name);
      setCoLegal(edit.legalName ?? "");
      setCoInn(edit.inn ?? "");
      setCoKpp(edit.kpp ?? "");
      setCoOgrn(edit.ogrn ?? "");
      setCoEmail(edit.email ?? "");
      setCoPhone(edit.phone ?? "");
      setCoWebsite(edit.website ?? "");
      setCoLegalAddress(edit.legalAddress ?? "");
      setCoPostalAddress(edit.postalAddress ?? "");
      setCoHeadName(edit.headName ?? "");
      setCoHeadPosition(edit.headPosition ?? "");
      setCoSignatoryName(edit.signatoryName ?? "");
      setCoSignatoryPosition(edit.signatoryPosition ?? "");
      setCoPlan(normalizeServicePlan(edit.servicePlan));
      setCoMaxLab(String(edit.maxLaboratories));
      setCoMaxDev(String(edit.maxDevices));
      setCoMaxEng(String(edit.maxEngineers));
      setCoLabTypes(edit.enabledLabTypesCsv || "LNK");
    } else {
      setCoName("");
      setCoLegal("");
      setCoInn("");
      setCoKpp("");
      setCoOgrn("");
      setCoEmail("");
      setCoPhone("");
      setCoWebsite("");
      setCoLegalAddress("");
      setCoPostalAddress("");
      setCoHeadName("");
      setCoHeadPosition("");
      setCoSignatoryName("");
      setCoSignatoryPosition("");
      setCoPlan("START");
      setCoMaxLab("1");
      setCoMaxDev("500");
      setCoMaxEng("100");
      setCoLabTypes("LNK");
    }
  }

  function openCompanyCreate() {
    setCoEdit(null);
    applyCompanyForm(null);
    setCoOpen(true);
  }

  function openCompanyEdit(c: AdminCompanyRow) {
    setCoEdit(c);
    applyCompanyForm(c);
    setCoOpen(true);
  }

  function openUserCreate() {
    setUsMode("create");
    setUsEditId(null);
    setUsEmail("");
    setUsPassword("");
    setUsName("");
    setUsRole("ENGINEER");
    setUsCompanyId(companies[0]?.id ?? "");
    setUsActive(true);
    setUsOpen(true);
  }

  function openEditUser(u: AdminUserRow) {
    setUsMode("edit");
    setUsEditId(u.id);
    setUsEmail(u.email ?? "");
    setUsPassword("");
    setUsName(u.name ?? "");
    setUsRole(u.role);
    setUsCompanyId(u.companyId ?? companies[0]?.id ?? "");
    setUsActive(u.isActive);
    setUsOpen(true);
  }

  async function onSaveCompany() {
    setCoBusy(true);
    const res = await upsertCompanyAdmin({
      id: coEdit?.id,
      name: coName,
      legalName: coLegal || undefined,
      inn: coInn || undefined,
      kpp: coKpp || undefined,
      ogrn: coOgrn || undefined,
      email: coEmail || undefined,
      phone: coPhone || undefined,
      website: coWebsite || undefined,
      legalAddress: coLegalAddress || undefined,
      postalAddress: coPostalAddress || undefined,
      headName: coHeadName || undefined,
      headPosition: coHeadPosition || undefined,
      signatoryName: coSignatoryName || undefined,
      signatoryPosition: coSignatoryPosition || undefined,
      servicePlan: coPlan || undefined,
      maxLaboratories: coMaxLab,
      maxDevices: coMaxDev,
      maxEngineers: coMaxEng,
      enabledLabTypesCsv: coLabTypes || undefined,
    });
    setCoBusy(false);
    if (res.ok) {
      toast({ title: coEdit ? "Компания обновлена" : "Компания создана" });
      setCoOpen(false);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  async function onDeleteCompany(c: AdminCompanyRow) {
    const res = await deleteCompanyAdmin(c.id);
    if (res.ok) {
      toast({ title: "Удалено" });
      setDeleteTarget(null);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  async function onSaveUser() {
    setUsBusy(true);
    if (usMode === "create") {
      const res = await createUserAdmin({
        email: usEmail,
        password: usPassword,
        name: usName || undefined,
        role: usRole,
        companyId: usRole === "SUPER_ADMIN" ? undefined : usCompanyId.trim() || undefined,
        isActive: usActive,
      });
      setUsBusy(false);
      if (res.ok) {
        toast({ title: "Пользователь создан" });
        setUsOpen(false);
        router.refresh();
      } else {
        toast({ title: "Ошибка", description: res.error, variant: "destructive" });
      }
      return;
    }
    if (!usEditId) {
      setUsBusy(false);
      return;
    }
    const res = await updateUserAdmin({
      id: usEditId,
      email: usEmail || undefined,
      password: usPassword || undefined,
      name: usName || undefined,
      role: usRole,
      companyId: usRole === "SUPER_ADMIN" ? null : usCompanyId.trim() || null,
      isActive: usActive,
    });
    setUsBusy(false);
    if (res.ok) {
      toast({ title: "Сохранено" });
      setUsOpen(false);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  return (
    <>
      <div className="mb-4 w-full">
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList>
            <TabsTrigger value="companies">Компании</TabsTrigger>
            <TabsTrigger value="users">Пользователи</TabsTrigger>
          </TabsList>

          <TabsContent value="companies" className="mt-4 space-y-3">
            <div className="surface-card rounded-3xl p-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3">
                  <div>
                    <h2 className="section-title text-lg font-semibold text-slate-950">Компании</h2>
                    <p className="text-sm text-slate-500">Управление лимитами, планами и ресурсами компаний.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">Всего: {companies.length}</Badge>
                    <Badge variant="info">По фильтру: {filteredCompanies.length}</Badge>
                  </div>
                </div>
                <Button size="sm" className="gap-1 self-start" onClick={openCompanyCreate}>
                  <Plus className="h-4 w-4" />
                  Новая компания
                </Button>
              </div>
              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={companyQuery}
                  onChange={(e) => setCompanyQuery(e.target.value)}
                  placeholder="Поиск по названию, ИНН, email или телефону..."
                  className="pl-9"
                />
              </div>
            </div>
            {filteredCompanies.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center border border-dashed rounded-xl">Нет компаний</p>
            ) : (
              <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-sm min-w-[720px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                      <th className="px-4 py-3 font-medium">Компания</th>
                      <th className="px-4 py-3 font-medium hidden sm:table-cell">ИНН</th>
                      <th className="px-4 py-3 font-medium">План / лимиты</th>
                      <th className="px-4 py-3 font-medium text-right">Польз.</th>
                      <th className="px-4 py-3 font-medium text-right hidden md:table-cell">Лаб.</th>
                      <th className="px-4 py-3 font-medium text-right hidden md:table-cell">СИ</th>
                      <th className="px-4 py-3 font-medium w-24" />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCompanies.map((c) => (
                      <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                        <td className="px-4 py-3">
                          <span className="font-medium text-slate-900">{c.name}</span>
                          {c.legalName && <span className="block text-xs text-slate-500">{c.legalName}</span>}
                        </td>
                        <td className="px-4 py-3 text-slate-600 font-mono text-xs hidden sm:table-cell">
                          {c.inn ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">
                          {c.servicePlan}
                          <span className="block text-slate-400">
                            лаб. {c.maxLaboratories} · СИ {c.maxDevices} · спец. {c.maxEngineers}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">{c._count.users}</td>
                        <td className="px-4 py-3 text-right tabular-nums hidden md:table-cell">
                          {c._count.laboratories}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums hidden md:table-cell">
                          {c._count.devices}
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex gap-1 justify-end">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => openCompanyEdit(c)}
                              aria-label="Изменить"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-600"
                              onClick={() => setDeleteTarget(c)}
                              aria-label="Удалить"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="users" className="mt-4 space-y-3">
            <div className="surface-card rounded-3xl p-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3">
                  <div>
                    <h2 className="section-title text-lg font-semibold text-slate-950">Пользователи</h2>
                    <p className="text-sm text-slate-500">Учётные записи, роли, активность и привязка к компаниям.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">Всего: {users.length}</Badge>
                    <Badge variant="info">По фильтру: {filteredUsers.length}</Badge>
                    <Badge variant="warning">Отключено: {users.filter((user) => !user.isActive).length}</Badge>
                  </div>
                </div>
                <Button size="sm" className="gap-1 self-start" onClick={openUserCreate}>
                  <Plus className="h-4 w-4" />
                  Новый пользователь
                </Button>
              </div>
              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Поиск по email, имени или компании..."
                  className="pl-9"
                />
              </div>
            </div>
            {filteredUsers.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center border border-dashed rounded-xl">Нет пользователей</p>
            ) : (
              <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-sm min-w-[640px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium hidden sm:table-cell">Имя</th>
                      <th className="px-4 py-3 font-medium">Роль</th>
                      <th className="px-4 py-3 font-medium hidden md:table-cell">Компания</th>
                      <th className="px-4 py-3 font-medium">Статус</th>
                      <th className="px-4 py-3 w-14" />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-mono text-xs">{u.email ?? "—"}</td>
                        <td className="px-4 py-3 hidden sm:table-cell">{u.name ?? "—"}</td>
                        <td className="px-4 py-3 text-xs">{userRoleLabel[u.role]}</td>
                        <td className="px-4 py-3 text-xs hidden md:table-cell text-slate-600">
                          {u.company?.name ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <Badge variant={u.isActive ? "success" : "secondary"}>
                            {u.isActive ? "Активен" : "Отключён"}
                          </Badge>
                        </td>
                        <td className="px-4 py-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEditUser(u)}
                            aria-label="Изменить"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={coOpen} onOpenChange={setCoOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{coEdit ? "Компания" : "Новая компания"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="space-y-1">
              <Label>Название</Label>
              <Input value={coName} onChange={(e) => setCoName(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Юр. название</Label>
              <Input value={coLegal} onChange={(e) => setCoLegal(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>ИНН</Label>
                <Input value={coInn} onChange={(e) => setCoInn(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>КПП</Label>
                <Input value={coKpp} onChange={(e) => setCoKpp(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>ОГРН</Label>
              <Input value={coOgrn} onChange={(e) => setCoOgrn(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Email</Label>
                <Input type="email" value={coEmail} onChange={(e) => setCoEmail(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Телефон</Label>
                <Input value={coPhone} onChange={(e) => setCoPhone(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Сайт</Label>
              <Input value={coWebsite} onChange={(e) => setCoWebsite(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Юридический адрес</Label>
              <Input value={coLegalAddress} onChange={(e) => setCoLegalAddress(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Почтовый адрес</Label>
              <Input value={coPostalAddress} onChange={(e) => setCoPostalAddress(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Руководитель компании</Label>
                <Input value={coHeadName} onChange={(e) => setCoHeadName(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Должность руководителя</Label>
                <Input value={coHeadPosition} onChange={(e) => setCoHeadPosition(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Подписант</Label>
                <Input value={coSignatoryName} onChange={(e) => setCoSignatoryName(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Должность подписанта</Label>
                <Input value={coSignatoryPosition} onChange={(e) => setCoSignatoryPosition(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>План</Label>
              <Select value={coPlan} onValueChange={(value) => setCoPlan(value as CompanyServicePlan)}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите план" />
                </SelectTrigger>
                <SelectContent>
                  {COMPANY_SERVICE_PLANS.map((plan) => (
                    <SelectItem key={plan.value} value={plan.value}>
                      {plan.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label>Макс. лаб.</Label>
                <Input value={coMaxLab} onChange={(e) => setCoMaxLab(e.target.value)} inputMode="numeric" />
              </div>
              <div className="space-y-1">
                <Label>Макс. приб.</Label>
                <Input value={coMaxDev} onChange={(e) => setCoMaxDev(e.target.value)} inputMode="numeric" />
              </div>
              <div className="space-y-1">
                <Label>Макс. инж.</Label>
                <Input value={coMaxEng} onChange={(e) => setCoMaxEng(e.target.value)} inputMode="numeric" />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Типы лабораторий (CSV)</Label>
              <Input value={coLabTypes} onChange={(e) => setCoLabTypes(e.target.value)} placeholder="LNK" />
            </div>
            {coEdit && (
              <p className="text-xs text-slate-500">
                Обновлено: {format(new Date(coEdit.updatedAt), "d.MM.yyyy HH:mm", { locale: ru })}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setCoOpen(false)}>
              Отмена
            </Button>
            <Button type="button" onClick={onSaveCompany} disabled={coBusy}>
              {coBusy ? "Сохранение…" : "Сохранить"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={usOpen} onOpenChange={setUsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{usMode === "create" ? "Новый пользователь" : "Пользователь"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="space-y-1">
              <Label>Email</Label>
              <Input type="email" value={usEmail} onChange={(e) => setUsEmail(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>{usMode === "create" ? "Пароль" : "Новый пароль (оставьте пустым, чтобы не менять)"}</Label>
              <Input
                type="password"
                autoComplete="new-password"
                value={usPassword}
                onChange={(e) => setUsPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Имя</Label>
              <Input value={usName} onChange={(e) => setUsName(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Роль</Label>
              <Select value={usRole} onValueChange={(v) => setUsRole(v as UserRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {userRoleLabel[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {usRole !== "SUPER_ADMIN" &&
              (companies.length === 0 ? (
                <p className="text-xs text-amber-700">Сначала создайте компанию.</p>
              ) : (
                <div className="space-y-1">
                  <Label>Компания</Label>
                  <Select value={usCompanyId} onValueChange={setUsCompanyId}>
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
              ))}
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={usActive} onChange={(e) => setUsActive(e.target.checked)} />
              <span>Активен</span>
            </label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setUsOpen(false)}>
              Отмена
            </Button>
            <Button type="button" onClick={onSaveUser} disabled={usBusy}>
              {usBusy ? "Сохранение…" : "Сохранить"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Удалить компанию${deleteTarget ? ` «${deleteTarget.name}»` : ""}?`}
        description="Удаление возможно только если в компании нет пользователей, лабораторий и средств измерения."
        confirmLabel="Удалить компанию"
        onConfirm={() => (deleteTarget ? onDeleteCompany(deleteTarget) : Promise.resolve())}
      />
    </>
  );
}
