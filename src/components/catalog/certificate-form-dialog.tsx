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
  certificateDialogFormSchema,
  type CertificateDialogFormValues,
} from "@/lib/validators/catalog";
import { upsertCertificate } from "@/lib/server/certificate-actions";
import { toast } from "@/hooks/use-toast";
import type { CertificateStatus } from "@prisma/client";

type CertInitial = {
  id: string;
  type: string;
  number: string;
  issueDate: string;
  expiryDate: string;
  fileUrl: string;
  status: CertificateStatus;
};

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  mode: "create" | "edit";
  engineerId: string;
  initial: CertInitial | null;
};

export function CertificateFormDialog({ open, onOpenChange, mode, engineerId, initial }: Props) {
  const router = useRouter();
  const form = useForm<CertificateDialogFormValues>({
    resolver: zodResolver(certificateDialogFormSchema),
    defaultValues: {
      type: "",
      number: "",
      issueDate: "",
      expiryDate: "",
      fileUrl: "",
      status: "VALID",
    },
  });

  useEffect(() => {
    if (!open) return;
    if (initial && mode === "edit") {
      form.reset({
        id: initial.id,
        type: initial.type,
        number: initial.number,
        issueDate: initial.issueDate.slice(0, 10),
        expiryDate: initial.expiryDate.slice(0, 10),
        fileUrl: initial.fileUrl === "—" ? "" : initial.fileUrl,
        status: initial.status,
      });
    } else {
      form.reset({
        type: "",
        number: "",
        issueDate: new Date().toISOString().slice(0, 10),
        expiryDate: "",
        fileUrl: "",
        status: "VALID",
      });
    }
  }, [open, initial, mode, form]);

  async function onSubmit(data: CertificateDialogFormValues) {
    const payload = {
      ...data,
      engineerId,
    };
    const res = await upsertCertificate(payload);
    if (res.ok) {
      toast({ title: mode === "create" ? "Удостоверение добавлено" : "Сохранено" });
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
            {mode === "create" ? "Новое удостоверение" : "Редактирование удостоверения"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cert-type">Тип</Label>
            <Input id="cert-type" {...form.register("type")} placeholder="Напр. Электробезопасность" />
            {form.formState.errors.type && (
              <p className="text-xs text-red-600">{form.formState.errors.type.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-num">Номер</Label>
            <Input id="cert-num" {...form.register("number")} />
            {form.formState.errors.number && (
              <p className="text-xs text-red-600">{form.formState.errors.number.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-issue">Дата выдачи</Label>
            <Input id="cert-issue" type="date" {...form.register("issueDate")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-exp">Действует до</Label>
            <Input id="cert-exp" type="date" {...form.register("expiryDate")} />
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
            Статус рассчитывается автоматически по дате окончания: система сама отметит запись как действующую,
            истекающую или просроченную.
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-url">Ссылка на файл</Label>
            <Input id="cert-url" placeholder="https://…" {...form.register("fileUrl")} />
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
