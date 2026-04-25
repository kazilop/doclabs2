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
import { engineerFormSchema, type EngineerFormValues } from "@/lib/validators/catalog";
import { upsertEngineer } from "@/lib/server/engineer-actions";
import { toast } from "@/hooks/use-toast";
import type { LinkUserOption } from "@/lib/catalog-link-user";

type CompanyOpt = { id: string; name: string };

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  mode: "create" | "edit";
  initial: {
    id: string;
    fullName: string;
    position: string | null;
    email: string | null;
    phone: string | null;
    companyId: string;
    userId?: string | null;
  } | null;
  companies: CompanyOpt[];
  userHasCompany: boolean;
  viewerCompanyId?: string;
  linkUsers: LinkUserOption[];
};

export function EngineerFormDialog({
  open,
  onOpenChange,
  mode,
  initial,
  companies,
  userHasCompany,
  viewerCompanyId,
  linkUsers,
}: Props) {
  const router = useRouter();
  const showCompanySelect = !userHasCompany && companies.length > 0;

  const form = useForm<EngineerFormValues>({
    resolver: zodResolver(engineerFormSchema),
    defaultValues: {
      fullName: "",
      position: "",
      email: "",
      phone: "",
      companyId: "",
      userId: "",
    },
  });

  const companyIdForLinks =
    mode === "edit" && initial
      ? initial.companyId
      : showCompanySelect && mode === "create"
        ? form.watch("companyId")
        : viewerCompanyId ?? "";

  const usersForCompany = linkUsers.filter((u) => u.companyId === companyIdForLinks);

  useEffect(() => {
    if (!open) return;
    form.reset({
      id: initial?.id,
      fullName: initial?.fullName ?? "",
      position: initial?.position ?? "",
      email: initial?.email ?? "",
      phone: initial?.phone ?? "",
      companyId: initial?.companyId ?? "",
      userId: initial?.userId?.trim() ?? "",
    });
  }, [open, initial, form]);

  async function onSubmit(data: EngineerFormValues) {
    if (mode === "create" && showCompanySelect && !data.companyId?.trim()) {
      toast({ title: "Выберите компанию", variant: "destructive" });
      return;
    }
    const res = await upsertEngineer(data);
    if (res.ok) {
      toast({ title: mode === "create" ? "Специалист добавлен" : "Сохранено" });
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
          <DialogTitle>{mode === "create" ? "Новый специалист" : "Редактирование"}</DialogTitle>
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
            <Label htmlFor="eng-name">ФИО</Label>
            <Input id="eng-name" {...form.register("fullName")} />
            {form.formState.errors.fullName && (
              <p className="text-xs text-red-600">{form.formState.errors.fullName.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="eng-pos">Должность</Label>
            <Input id="eng-pos" {...form.register("position")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="eng-email">Email</Label>
            <Input id="eng-email" type="email" {...form.register("email")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="eng-phone">Телефон</Label>
            <Input id="eng-phone" {...form.register("phone")} />
          </div>
          {companyIdForLinks ? (
            <div className="space-y-1.5">
              <Label>Учётная запись в системе</Label>
              <Select
                value={form.watch("userId")?.trim() ? form.watch("userId")! : "__none__"}
                onValueChange={(v) => form.setValue("userId", v === "__none__" ? "" : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Не привязан" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Не привязан</SelectItem>
                  {usersForCompany.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {(u.email ?? u.id) + (u.name ? ` · ${u.name}` : "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {usersForCompany.length === 0 && (
                <p className="text-xs text-slate-500">В этой компании пока нет пользователей с компанией в профиле.</p>
              )}
            </div>
          ) : showCompanySelect && mode === "create" ? (
            <p className="text-xs text-slate-500">Чтобы привязать вход в систему к карточке, сначала выберите компанию.</p>
          ) : null}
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
