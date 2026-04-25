"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { labTypeLabel } from "@/lib/labels";
import { LaboratoryFormDialog } from "@/components/catalog/laboratory-form-dialog";
import { deleteLaboratory } from "@/lib/server/laboratory-actions";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { FileDown, FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { LaboratoryType } from "@prisma/client";
import { ConfirmDialog } from "@/components/app/confirm-dialog";

export type LabRow = {
  id: string;
  name: string;
  type: LaboratoryType;
  customTypeName: string | null;
  location: string | null;
  companyId: string;
  company: { name: string } | null;
  _count: { laboratoryDevices: number; laboratoryEngineers: number };
};

type Props = {
  rows: LabRow[];
  canManage: boolean;
  companies: { id: string; name: string }[];
  userHasCompany: boolean;
};

export function LaboratoriesClient({ rows, canManage, companies, userHasCompany }: Props) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | LaboratoryType>("ALL");
  const [deleteTarget, setDeleteTarget] = useState<LabRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [row.name, row.location, row.customTypeName, row.company?.name]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(normalizedQuery));
      const matchesType = typeFilter === "ALL" || row.type === typeFilter;
      return matchesQuery && matchesType;
    });
  }, [rows, query, typeFilter]);

  async function onDelete(id: string) {
    setDeleteBusy(true);
    const res = await deleteLaboratory(id);
    setDeleteBusy(false);
    if (res.ok) {
      toast({ title: "Удалено" });
      setDeleteTarget(null);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  return (
    <>
      <div className="surface-card rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div>
              <h2 className="section-title text-lg font-semibold text-slate-950">Реестр лабораторий</h2>
              <p className="text-sm text-slate-500">Фильтруйте список по названию, расположению и типу лаборатории.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">Всего: {rows.length}</Badge>
              <Badge variant="info">По фильтру: {filteredRows.length}</Badge>
              <Badge variant="success">PDF-паспорта доступны</Badge>
            </div>
          </div>
          {canManage && (
            <Button onClick={() => setCreateOpen(true)} size="sm" className="gap-1 self-start">
              <Plus className="h-4 w-4" />
              Добавить лабораторию
            </Button>
          )}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1.7fr)_minmax(220px,0.8fr)]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию, адресу, типу или компании..."
              className="pl-9"
            />
          </div>
          <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as "ALL" | LaboratoryType)}>
            <SelectTrigger>
              <SelectValue placeholder="Тип лаборатории" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Все типы</SelectItem>
              {Object.entries(labTypeLabel).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <Card className="border-dashed mt-4">
          <CardContent className="py-10 text-center text-slate-500">
            {rows.length === 0 ? "Нет лабораторий по фильтру" : "По текущим фильтрам лаборатории не найдены"}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 mt-4">
          {filteredRows.map((lab) => (
            <Card key={lab.id} className="shadow-sm border-slate-200">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">
                    <Link href={`/laboratories/${lab.id}`} className="hover:underline text-slate-900">
                      {lab.name}
                    </Link>
                  </CardTitle>
                  <div className="flex items-center gap-1 shrink-0">
                    <Badge variant="secondary">{labTypeLabel[lab.type]}</Badge>
                    {canManage && (
                      <>
                        <Button type="button" variant="ghost" size="icon" className="h-8 w-8" asChild>
                          <Link href={`/laboratories/${lab.id}/passport`} aria-label="Изменить паспорт">
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600"
                          onClick={() => setDeleteTarget(lab)}
                          aria-label="Удалить"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                {lab.company && <p className="text-xs text-slate-500">{lab.company.name}</p>}
              </CardHeader>
              <CardContent className="text-sm text-slate-600 space-y-1">
                {lab.location && <p>Адрес: {lab.location}</p>}
                {lab.customTypeName && <p>Тип: {lab.customTypeName}</p>}
                <p>
                  СИ: {lab._count.laboratoryDevices}, специалистов:{" "}
                  {lab._count.laboratoryEngineers}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button variant="outline" size="sm" className="gap-1" asChild>
                    <Link href={`/laboratories/${lab.id}/passport`}>
                      <Pencil className="h-3.5 w-3.5" />
                      Паспорт
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1" asChild>
                    <a href={`/api/laboratories/${lab.id}/pdf`} target="_blank" rel="noreferrer">
                      <FileDown className="h-3.5 w-3.5" />
                      PDF
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1" asChild>
                    <a href={`/api/laboratories/${lab.id}/docx`} target="_blank" rel="noreferrer">
                      <FileText className="h-3.5 w-3.5" />
                      Word
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <LaboratoryFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        initial={null}
        companies={companies}
        userHasCompany={userHasCompany}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Удалить лабораторию?"
        description="Связи со средствами измерения и специалистами будут сняты. Удаление нельзя отменить."
        confirmLabel="Удалить лабораторию"
        busy={deleteBusy}
        onConfirm={() => (deleteTarget ? onDelete(deleteTarget.id) : Promise.resolve())}
      />
    </>
  );
}
