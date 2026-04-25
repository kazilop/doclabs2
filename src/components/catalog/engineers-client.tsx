"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EngineerFormDialog } from "@/components/catalog/engineer-form-dialog";
import type { LinkUserOption } from "@/lib/catalog-link-user";
import {
  Plus,
  Pencil,
  Search,
  UserRoundSearch,
  Mail,
  Phone,
  Building2,
  FlaskConical,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Users,
} from "lucide-react";

export type EngineerRow = {
  id: string;
  fullName: string;
  position: string | null;
  email: string | null;
  phone: string | null;
  photoUrl?: string | null;
  userId: string | null;
  linkedUser: { id: string; email: string | null; name: string | null } | null;
  companyId: string;
  company: { name: string } | null;
  _count: { certificates: number; laboratoryEngineers: number };
};

type Props = {
  rows: EngineerRow[];
  canManage: boolean;
  companies: { id: string; name: string }[];
  userHasCompany: boolean;
  viewerCompanyId?: string;
  linkUsers: LinkUserOption[];
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + (parts[1][0] ?? "")).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

const avatarColors = [
  "from-blue-500 to-blue-700",
  "from-violet-500 to-purple-700",
  "from-emerald-500 to-teal-700",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-700",
  "from-cyan-500 to-blue-600",
  "from-indigo-500 to-blue-700",
];

function pickColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % avatarColors.length;
  return avatarColors[h];
}

function EngineerCard({
  engineer,
  canManage,
  onEdit,
}: {
  engineer: EngineerRow;
  canManage: boolean;
  onEdit: (e: EngineerRow) => void;
}) {
  const initials = getInitials(engineer.fullName);
  const colorGrad = pickColor(engineer.fullName);

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 hover:border-blue-200 hover:shadow-md shadow-sm transition-all duration-200 overflow-hidden flex flex-col">
      {/* Top section */}
      <div className="p-4 flex items-start gap-4">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colorGrad} flex items-center justify-center text-white text-lg font-bold shadow-md overflow-hidden`}>
            {engineer.photoUrl ? (
              <Image
                src={engineer.photoUrl}
                alt={engineer.fullName}
                fill
                className="object-cover"
                sizes="56px"
              />
            ) : (
              initials
            )}
          </div>
          {/* Account link status */}
          <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center ${engineer.linkedUser ? "bg-emerald-500" : "bg-amber-400"}`}>
            {engineer.linkedUser ? (
              <CheckCircle2 className="w-2.5 h-2.5 text-white" />
            ) : (
              <AlertCircle className="w-2.5 h-2.5 text-white" />
            )}
          </div>
        </div>

        {/* Name + info */}
        <div className="flex-1 min-w-0">
          <Link
            href={`/engineers/${engineer.id}`}
            className="font-semibold text-slate-900 hover:text-blue-600 transition-colors text-base leading-snug line-clamp-1"
          >
            {engineer.fullName}
          </Link>
          {engineer.position && (
            <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{engineer.position}</p>
          )}
          {engineer.company && (
            <p className="text-xs text-blue-600/70 mt-1 flex items-center gap-1">
              <Building2 className="w-3 h-3" />
              {engineer.company.name}
            </p>
          )}
        </div>

        {/* Edit button */}
        {canManage && (
          <button
            type="button"
            onClick={() => onEdit(engineer)}
            className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            aria-label="Изменить"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-px bg-slate-100 border-t border-slate-100">
        <div className="bg-white px-4 py-2.5 flex items-center gap-2">
          <FlaskConical className="w-3.5 h-3.5 text-slate-400" />
          <div>
            <p className="text-[10px] text-slate-500 leading-none">Удостоверений</p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5">{engineer._count.certificates}</p>
          </div>
        </div>
        <div className="bg-white px-4 py-2.5 flex items-center gap-2">
          <Building2 className="w-3.5 h-3.5 text-slate-400" />
          <div>
            <p className="text-[10px] text-slate-500 leading-none">Лабораторий</p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5">{engineer._count.laboratoryEngineers}</p>
          </div>
        </div>
      </div>

      {/* Contact row */}
      {(engineer.email || engineer.phone) && (
        <div className="px-4 py-2.5 flex flex-wrap gap-3 border-t border-slate-100 text-xs text-slate-500">
          {engineer.email && (
            <a href={`mailto:${engineer.email}`} className="flex items-center gap-1.5 hover:text-blue-600 transition-colors truncate max-w-full">
              <Mail className="w-3 h-3 shrink-0" />
              <span className="truncate">{engineer.email}</span>
            </a>
          )}
          {engineer.phone && (
            <a href={`tel:${engineer.phone}`} className="flex items-center gap-1.5 hover:text-blue-600 transition-colors">
              <Phone className="w-3 h-3 shrink-0" />
              {engineer.phone}
            </a>
          )}
        </div>
      )}

      {/* Account status / action */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100">
        {engineer.linkedUser ? (
          <span className="text-xs text-emerald-600 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Аккаунт привязан
          </span>
        ) : (
          <span className="text-xs text-amber-600 font-medium flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            Нет привязки к аккаунту
          </span>
        )}
        <Link
          href={`/engineers/${engineer.id}`}
          className="text-xs text-slate-400 hover:text-blue-600 flex items-center gap-1 transition-colors"
        >
          Профиль <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}

export function EngineersClient({
  rows,
  canManage,
  companies,
  userHasCompany,
  viewerCompanyId,
  linkUsers,
}: Props) {
  const [createOpen, setCreateOpen] = useState(false);
  const [editInitial, setEditInitial] = useState<EngineerRow | null>(null);
  const [query, setQuery] = useState("");
  const [linkFilter, setLinkFilter] = useState<"ALL" | "LINKED" | "UNLINKED">("ALL");

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesQuery =
        q.length === 0 ||
        [row.fullName, row.position, row.email, row.phone, row.company?.name, row.linkedUser?.email, row.linkedUser?.name]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      const matchesLink =
        linkFilter === "ALL" ||
        (linkFilter === "LINKED" ? !!row.linkedUser : !row.linkedUser);
      return matchesQuery && matchesLink;
    });
  }, [rows, query, linkFilter]);

  const unlinkedCount = filteredRows.filter((r) => !r.linkedUser).length;

  return (
    <>
      {/* ── Toolbar ─────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">Реестр специалистов</h2>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-full px-2.5 py-1 font-medium">
                <Users className="w-3 h-3" />
                Всего: {rows.length}
              </span>
              <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-600 border border-blue-100 rounded-full px-2.5 py-1 font-medium">
                В фильтре: {filteredRows.length}
              </span>
              {unlinkedCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2.5 py-1 font-medium">
                  <AlertCircle className="w-3 h-3" />
                  Без аккаунта: {unlinkedCount}
                </span>
              )}
            </div>
          </div>
          {canManage && (
            <Button onClick={() => setCreateOpen(true)} size="sm" className="gap-1.5 h-9 shrink-0">
              <Plus className="h-4 w-4" />
              Добавить специалиста
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по ФИО, email, должности..."
              className="pl-9 h-9"
            />
          </div>
          <Select value={linkFilter} onValueChange={(v) => setLinkFilter(v as typeof linkFilter)}>
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Связка с аккаунтом" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Все специалисты</SelectItem>
              <SelectItem value="LINKED">С привязанным аккаунтом</SelectItem>
              <SelectItem value="UNLINKED">Без привязанного аккаунта</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ── Content ─────────────────────────────── */}
      {filteredRows.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 py-16 text-center">
          <UserRoundSearch className="mx-auto mb-3 h-10 w-10 text-slate-200" />
          <p className="text-slate-500 font-medium">
            {rows.length === 0 ? "Нет специалистов" : "По запросу ничего не найдено"}
          </p>
          {rows.length === 0 && canManage && (
            <p className="text-sm text-slate-400 mt-1">Нажмите «Добавить специалиста» чтобы начать</p>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredRows.map((e) => (
            <EngineerCard
              key={e.id}
              engineer={e}
              canManage={canManage}
              onEdit={setEditInitial}
            />
          ))}
        </div>
      )}

      {/* ── Dialogs ──────────────────────────────── */}
      <EngineerFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        initial={null}
        companies={companies}
        userHasCompany={userHasCompany}
        viewerCompanyId={viewerCompanyId}
        linkUsers={linkUsers}
      />
      <EngineerFormDialog
        open={!!editInitial}
        onOpenChange={(v) => !v && setEditInitial(null)}
        mode="edit"
        initial={
          editInitial
            ? {
                id: editInitial.id,
                fullName: editInitial.fullName,
                position: editInitial.position,
                email: editInitial.email,
                phone: editInitial.phone,
                companyId: editInitial.companyId,
                userId: editInitial.userId,
              }
            : null
        }
        companies={companies}
        userHasCompany={userHasCompany}
        viewerCompanyId={viewerCompanyId}
        linkUsers={linkUsers}
      />
    </>
  );
}
