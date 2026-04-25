"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { laboratoryFormSchema, type LaboratoryFormValues } from "@/lib/validators/catalog";
import { upsertLaboratory } from "@/lib/server/laboratory-actions";
import { toast } from "@/hooks/use-toast";
import { labTypeLabel } from "@/lib/labels";
import type { LaboratoryType } from "@prisma/client";

type CompanyOpt = { id: string; name: string };

type LabInitial = {
  id: string;
  name: string;
  type: LaboratoryType;
  customTypeName: string | null;
  location: string | null;
  companyId: string;
};

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  mode: "create" | "edit";
  initial: LabInitial | null;
  companies: CompanyOpt[];
  userHasCompany: boolean;
};

export function LaboratoryFormDialog({
  open,
  onOpenChange,
  mode,
  initial,
  companies,
  userHasCompany,
}: Props) {
  const router = useRouter();
  const showCompanySelect = !userHasCompany && companies.length > 0;

  const form = useForm<LaboratoryFormValues>({
    resolver: zodResolver(laboratoryFormSchema),
    defaultValues: {
      name: "",
      type: "LNK",
      customTypeName: "",
      location: "",
      companyId: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      id: initial?.id,
      name: initial?.name ?? "",
      type: initial?.type ?? "LNK",
      customTypeName: initial?.customTypeName ?? "",
      location: initial?.location ?? "",
      companyId: initial?.companyId ?? "",
    });
  }, [open, initial, form]);

  async function onSubmit(data: LaboratoryFormValues) {
    if (mode === "create" && showCompanySelect && !data.companyId?.trim()) {
      toast({ title: "Выберите компанию", variant: "destructive" });
      return;
    }
    const res = await upsertLaboratory(data);
    if (res.ok) {
      toast({ title: mode === "create" ? "Создано" : "Сохранено" });
      onOpenChange(false);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Новая лаборатория" : "Редактирование лаборатории"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {showCompanySelect && mode === "create" && (
            <div className="space-y-1.5">
              <Label>Компания</Label>
              <Select
                value={form.watch("companyId") || ""}
                onValueChange={(v) => form.setValue("companyId", v)}
              >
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
              {form.formState.errors.companyId && (
                <p className="text-xs text-red-600">Обязательно для выбора</p>
              )}
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="lab-name">Название</Label>
            <Input id="lab-name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-xs text-red-600">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Тип</Label>
            <Select
              value={form.watch("type")}
              onValueChange={(v) => form.setValue("type", v as LaboratoryType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(labTypeLabel) as LaboratoryType[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {labTypeLabel[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lab-custom">Уточнение типа</Label>
            <Input id="lab-custom" {...form.register("customTypeName")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lab-loc">Адрес / расположение</Label>
            <Input id="lab-loc" {...form.register("location")} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Сохранение…" : "Сохранить"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
