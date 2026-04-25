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
  calibrationDialogFormSchema,
  type CalibrationDialogFormValues,
} from "@/lib/validators/catalog";
import { createCalibration, updateCalibration } from "@/lib/server/calibration-actions";
import { toast } from "@/hooks/use-toast";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  mode: "create" | "edit";
  deviceId: string;
  deviceLabel: string;
  initial?: {
    id: string;
    date: string;
    expiryDate: string;
    certificateNumber: string;
    fileUrl: string;
  } | null;
};

export function CalibrationFormDialog({
  open,
  onOpenChange,
  mode,
  deviceId,
  deviceLabel,
  initial,
}: Props) {
  const router = useRouter();
  const form = useForm<CalibrationDialogFormValues>({
    resolver: zodResolver(calibrationDialogFormSchema),
    defaultValues: {
      date: "",
      expiryDate: "",
      certificateNumber: "",
      fileUrl: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && initial) {
      form.reset({
        id: initial.id,
        date: initial.date.slice(0, 10),
        expiryDate: initial.expiryDate.slice(0, 10),
        certificateNumber: initial.certificateNumber,
        fileUrl: initial.fileUrl === "—" ? "" : initial.fileUrl,
      });
    } else {
      form.reset({
        date: new Date().toISOString().slice(0, 10),
        expiryDate: "",
        certificateNumber: "",
        fileUrl: "",
      });
    }
  }, [open, mode, initial, form]);

  async function onSubmit(data: CalibrationDialogFormValues) {
    if (mode === "edit" && data.id) {
      const res = await updateCalibration({
        id: data.id,
        date: data.date,
        expiryDate: data.expiryDate,
        certificateNumber: data.certificateNumber,
        fileUrl: data.fileUrl,
      });
      if (res.ok) {
        toast({ title: "Поверка обновлена" });
        onOpenChange(false);
        router.refresh();
      } else {
        toast({ title: "Ошибка", description: res.error, variant: "destructive" });
      }
      return;
    }

    const res = await createCalibration({
      deviceId,
      date: data.date,
      expiryDate: data.expiryDate,
      certificateNumber: data.certificateNumber,
      fileUrl: data.fileUrl,
    });
    if (res.ok) {
      toast({ title: "Поверка добавлена" });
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
          <DialogTitle>{mode === "edit" ? "Редактирование поверки" : "Новая поверка"}</DialogTitle>
          <p className="text-sm text-slate-500">{deviceLabel}</p>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cal-date">Дата поверки</Label>
            <Input id="cal-date" type="date" {...form.register("date")} />
            {form.formState.errors.date && (
              <p className="text-xs text-red-600">{form.formState.errors.date.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cal-exp">Действует до</Label>
            <Input id="cal-exp" type="date" {...form.register("expiryDate")} />
            {form.formState.errors.expiryDate && (
              <p className="text-xs text-red-600">{form.formState.errors.expiryDate.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cal-cert">Номер сертификата / свидетельства</Label>
            <Input id="cal-cert" {...form.register("certificateNumber")} />
            {form.formState.errors.certificateNumber && (
              <p className="text-xs text-red-600">{form.formState.errors.certificateNumber.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cal-url">Ссылка на файл (необязательно)</Label>
            <Input id="cal-url" placeholder="https://…" {...form.register("fileUrl")} />
            <p className="text-xs text-slate-400">Если пусто — будет заглушка в БД</p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Сохранение…" : mode === "edit" ? "Сохранить" : "Добавить"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
