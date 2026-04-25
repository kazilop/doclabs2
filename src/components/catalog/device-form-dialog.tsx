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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { deviceFormSchema, type DeviceFormValues } from "@/lib/validators/catalog";
import { upsertDevice } from "@/lib/server/device-actions";
import { toast } from "@/hooks/use-toast";
import { deviceStatusLabel, deviceCriticalityLabel } from "@/lib/labels";
import type { DeviceCriticality, DeviceStatus } from "@prisma/client";

type CompanyOpt = { id: string; name: string };

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  mode: "create" | "edit";
  initial: {
    id: string;
    name: string;
    serialNumber: string;
    model: string | null;
    manufacturer: string | null;
    type: string | null;
    manufactureYear: number | null;
    criticality: DeviceCriticality;
    blockedFromUse: boolean;
    warrantyUntil: string | null;
    firmwareVersion: string | null;
    storageConditionsNote: string | null;
    status: DeviceStatus;
    companyId: string;
  } | null;
  companies: CompanyOpt[];
  userHasCompany: boolean;
};

export function DeviceFormDialog({
  open,
  onOpenChange,
  mode,
  initial,
  companies,
  userHasCompany,
}: Props) {
  const router = useRouter();
  const showCompanySelect = !userHasCompany && companies.length > 0;

  const form = useForm<DeviceFormValues>({
    resolver: zodResolver(deviceFormSchema),
    defaultValues: {
      name: "",
      serialNumber: "",
      model: "",
      manufacturer: "",
      type: "",
      manufactureYear: "",
      criticality: "MEDIUM",
      blockedFromUse: false,
      warrantyUntil: "",
      firmwareVersion: "",
      storageConditionsNote: "",
      status: "ACTIVE",
      companyId: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      id: initial?.id,
      name: initial?.name ?? "",
      serialNumber: initial?.serialNumber ?? "",
      model: initial?.model ?? "",
      manufacturer: initial?.manufacturer ?? "",
      type: initial?.type ?? "",
      manufactureYear: initial?.manufactureYear != null ? String(initial.manufactureYear) : "",
      criticality: initial?.criticality ?? "MEDIUM",
      blockedFromUse: initial?.blockedFromUse ?? false,
      warrantyUntil: initial?.warrantyUntil?.slice(0, 10) ?? "",
      firmwareVersion: initial?.firmwareVersion ?? "",
      storageConditionsNote: initial?.storageConditionsNote ?? "",
      status: initial?.status ?? "ACTIVE",
      companyId: initial?.companyId ?? "",
    });
  }, [open, initial, form]);

  async function onSubmit(data: DeviceFormValues) {
    if (mode === "create" && showCompanySelect && !data.companyId?.trim()) {
      toast({ title: "Выберите компанию", variant: "destructive" });
      return;
    }
    const res = await upsertDevice(data);
    if (res.ok) {
      toast({ title: mode === "create" ? "Средство измерения добавлено" : "Сохранено" });
      onOpenChange(false);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Новое средство измерения" : "Редактирование средства измерения"}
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
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="dev-name">Наименование</Label>
            <Input id="dev-name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-xs text-red-600">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dev-serial">Серийный номер</Label>
            <Input id="dev-serial" {...form.register("serialNumber")} />
            {form.formState.errors.serialNumber && (
              <p className="text-xs text-red-600">{form.formState.errors.serialNumber.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dev-model">Модель</Label>
            <Input id="dev-model" {...form.register("model")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dev-mfr">Производитель</Label>
            <Input id="dev-mfr" {...form.register("manufacturer")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dev-type">Тип / назначение</Label>
            <Input id="dev-type" {...form.register("type")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dev-myear">Год выпуска</Label>
            <Input id="dev-myear" placeholder="необязательно" {...form.register("manufactureYear")} />
          </div>
          <div className="space-y-1.5">
            <Label>Критичность для измерений</Label>
            <Select
              value={form.watch("criticality") || "MEDIUM"}
              onValueChange={(v) => form.setValue("criticality", v as DeviceCriticality)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(deviceCriticalityLabel) as DeviceCriticality[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {deviceCriticalityLabel[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="dev-blocked"
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300"
              checked={!!form.watch("blockedFromUse")}
              onChange={(e) => form.setValue("blockedFromUse", e.target.checked)}
            />
            <Label htmlFor="dev-blocked" className="font-normal">
              Запрет использования (до устранения / поверки)
            </Label>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dev-warranty">Гарантия до</Label>
            <Input id="dev-warranty" type="date" {...form.register("warrantyUntil")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dev-fw">Версия ПО / прошивки</Label>
            <Input id="dev-fw" {...form.register("firmwareVersion")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dev-storage">Условия хранения</Label>
            <Textarea id="dev-storage" rows={2} {...form.register("storageConditionsNote")} />
          </div>
          <div className="space-y-1.5">
            <Label>Статус</Label>
            <Select
              value={form.watch("status")}
              onValueChange={(v) => form.setValue("status", v as DeviceStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(deviceStatusLabel) as DeviceStatus[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {deviceStatusLabel[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
