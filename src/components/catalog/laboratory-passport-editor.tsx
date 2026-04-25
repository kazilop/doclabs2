"use client";

import { useMemo, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Download, FileText, ShieldCheck } from "lucide-react";
import type { LaboratoryType, PassportProfile } from "@prisma/client";
import { laboratoryPassportFormSchema, type LaboratoryPassportFormValues } from "@/lib/validators/catalog";
import { upsertLaboratoryPassport } from "@/lib/server/laboratory-actions";
import { labTypeLabel } from "@/lib/labels";
import { passportProfileLabel, passportProfileSections } from "@/lib/laboratory-passport-profile";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Props = {
  laboratoryId: string;
  canManage: boolean;
  initial: LaboratoryPassportFormValues;
  completionPercent: number;
  missingFields: { key: string; label: string }[];
  warnings: string[];
  stats: { devices: number; engineers: number };
  company: {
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
  };
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-red-600">{message}</p>;
}

function SectionTextarea({
  label,
  disabled,
  error,
  children,
}: {
  label: string;
  disabled: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      <FieldError message={error} />
    </div>
  );
}

export function LaboratoryPassportEditor({
  laboratoryId,
  canManage,
  initial,
  completionPercent,
  missingFields,
  warnings,
  stats,
  company,
}: Props) {
  const router = useRouter();
  const form = useForm<LaboratoryPassportFormValues>({
    resolver: zodResolver(laboratoryPassportFormSchema),
    defaultValues: initial,
  });

  const profile = form.watch("passportProfile");
  const sections = passportProfileSections[profile];

  const companyLines = useMemo(
    () =>
      [
        company.legalName || company.name,
        company.inn ? `ИНН: ${company.inn}` : null,
        company.kpp ? `КПП: ${company.kpp}` : null,
        company.ogrn ? `ОГРН: ${company.ogrn}` : null,
        company.legalAddress ? `Юр. адрес: ${company.legalAddress}` : null,
        company.postalAddress ? `Почтовый адрес: ${company.postalAddress}` : null,
        company.email ? `Email: ${company.email}` : null,
        company.phone ? `Тел.: ${company.phone}` : null,
        company.website ? `Сайт: ${company.website}` : null,
      ].filter(Boolean) as string[],
    [company]
  );

  async function onSubmit(values: LaboratoryPassportFormValues) {
    const res = await upsertLaboratoryPassport(values);
    if (res.ok) {
      toast({ title: "Паспорт лаборатории сохранён" });
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  return (
    <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_360px]">
        <div className="space-y-6">
          <Card className="surface-card rounded-3xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Общие сведения</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="lab-name">Наименование лаборатории</Label>
                <Input id="lab-name" disabled={!canManage} {...form.register("name")} />
                <FieldError message={form.formState.errors.name?.message} />
              </div>
              <div className="space-y-1.5">
                <Label>Тип лаборатории</Label>
                <Select
                  disabled={!canManage}
                  value={form.watch("type")}
                  onValueChange={(value) => form.setValue("type", value as LaboratoryType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(labTypeLabel) as LaboratoryType[]).map((key) => (
                      <SelectItem key={key} value={key}>
                        {labTypeLabel[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Профиль паспорта</Label>
                <Select
                  disabled={!canManage}
                  value={profile}
                  onValueChange={(value) => form.setValue("passportProfile", value as PassportProfile)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(passportProfileLabel) as PassportProfile[]).map((key) => (
                      <SelectItem key={key} value={key}>
                        {passportProfileLabel[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lab-custom-type">Уточнение типа</Label>
                <Input id="lab-custom-type" disabled={!canManage} {...form.register("customTypeName")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lab-code">Код / номер лаборатории</Label>
                <Input id="lab-code" disabled={!canManage} {...form.register("labCode")} />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="lab-location">Адрес / расположение</Label>
                <Input id="lab-location" disabled={!canManage} {...form.register("location")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lab-department">Подразделение</Label>
                <Input id="lab-department" disabled={!canManage} {...form.register("departmentName")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="passport-version">Версия паспорта</Label>
                <Input id="passport-version" disabled={!canManage} {...form.register("passportVersion")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="approved-at">Дата утверждения</Label>
                <Input id="approved-at" type="date" disabled={!canManage} {...form.register("approvedAt")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="created-basis">Основание создания</Label>
                <Input id="created-basis" disabled={!canManage} {...form.register("createdBasis")} />
              </div>
            </CardContent>
          </Card>

          <Card className="surface-card rounded-3xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Руководитель и ответственные</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="head-name">Руководитель лаборатории</Label>
                <Input id="head-name" disabled={!canManage} {...form.register("headName")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="head-position">Должность руководителя</Label>
                <Input id="head-position" disabled={!canManage} {...form.register("headPosition")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="responsible-name">Ответственное лицо</Label>
                <Input id="responsible-name" disabled={!canManage} {...form.register("responsibleName")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="responsible-position">Должность ответственного</Label>
                <Input id="responsible-position" disabled={!canManage} {...form.register("responsiblePosition")} />
              </div>
            </CardContent>
          </Card>

          <Card className="surface-card rounded-3xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Паспортные разделы</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <SectionTextarea
                label="Область работ"
                disabled={!canManage}
                error={form.formState.errors.scopeDescription?.message}
              >
                <Textarea disabled={!canManage} {...form.register("scopeDescription")} />
              </SectionTextarea>
              <SectionTextarea
                label="Методики и нормативные документы"
                disabled={!canManage}
                error={form.formState.errors.methodsAndStandards?.message}
              >
                <Textarea disabled={!canManage} {...form.register("methodsAndStandards")} />
              </SectionTextarea>
              <SectionTextarea
                label="Помещения"
                disabled={!canManage}
                error={form.formState.errors.roomsSummary?.message}
              >
                <Textarea disabled={!canManage} {...form.register("roomsSummary")} />
              </SectionTextarea>
              <SectionTextarea
                label="Условия окружающей среды"
                disabled={!canManage}
                error={form.formState.errors.environmentConditions?.message}
              >
                <Textarea disabled={!canManage} {...form.register("environmentConditions")} />
              </SectionTextarea>
              <SectionTextarea
                label="Оснащение и примечания по оборудованию"
                disabled={!canManage}
                error={form.formState.errors.equipmentNotes?.message}
              >
                <Textarea disabled={!canManage} {...form.register("equipmentNotes")} />
              </SectionTextarea>
              <SectionTextarea
                label="Документы системы качества"
                disabled={!canManage}
                error={form.formState.errors.qualityDocuments?.message}
              >
                <Textarea disabled={!canManage} {...form.register("qualityDocuments")} />
              </SectionTextarea>
              <SectionTextarea label="Примечания" disabled={!canManage} error={form.formState.errors.notes?.message}>
                <Textarea disabled={!canManage} {...form.register("notes")} />
              </SectionTextarea>
            </CardContent>
          </Card>

          <Card className="surface-card rounded-3xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Регистрационные сведения ЭТЛ</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reg-number">Регистрационный номер</Label>
                <Input id="reg-number" disabled={!canManage} {...form.register("registrationNumber")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-issued-by">Кем выдана регистрация</Label>
                <Input id="reg-issued-by" disabled={!canManage} {...form.register("registrationIssuedBy")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-issued-at">Дата выдачи</Label>
                <Input id="reg-issued-at" type="date" disabled={!canManage} {...form.register("registrationIssuedAt")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-valid-until">Срок действия</Label>
                <Input
                  id="reg-valid-until"
                  type="date"
                  disabled={!canManage}
                  {...form.register("registrationValidUntil")}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="surface-card rounded-3xl">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Готовность паспорта
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Заполнено</span>
                  <span className="font-semibold text-slate-900">{completionPercent}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${completionPercent}%` }} />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">Профиль: {passportProfileLabel[profile]}</Badge>
                <Badge variant="info">СИ: {stats.devices}</Badge>
                <Badge variant="info">Специалисты: {stats.engineers}</Badge>
              </div>
              <div className="space-y-2">
                {sections.map((section) => (
                  <div key={section} className="rounded-2xl bg-slate-50 px-3 py-2 text-slate-600">
                    {section}
                  </div>
                ))}
              </div>
              {missingFields.length > 0 && (
                <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-3">
                  <p className="flex items-center gap-2 font-medium text-amber-900">
                    <AlertTriangle className="h-4 w-4" />
                    Не хватает обязательных полей
                  </p>
                  <ul className="space-y-1 text-sm text-amber-900">
                    {missingFields.map((field) => (
                      <li key={field.key}>• {field.label}</li>
                    ))}
                  </ul>
                </div>
              )}
              {warnings.length > 0 && (
                <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="font-medium text-slate-900">Предупреждения</p>
                  <ul className="space-y-1 text-sm text-slate-600">
                    {warnings.map((warning) => (
                      <li key={warning}>• {warning}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
                <Button type="button" variant="outline" className="gap-2" asChild>
                  <a href={`/api/laboratories/${laboratoryId}/pdf`} target="_blank" rel="noreferrer">
                    <Download className="h-4 w-4" />
                    Скачать PDF
                  </a>
                </Button>
                <Button type="button" variant="outline" className="gap-2" asChild>
                  <a href={`/api/laboratories/${laboratoryId}/docx`} target="_blank" rel="noreferrer">
                    <FileText className="h-4 w-4" />
                    Скачать Word
                  </a>
                </Button>
              </div>
              <Button type="button" variant="ghost" className="w-full" asChild>
                <Link href={`/laboratories/${laboratoryId}`}>Вернуться в карточку лаборатории</Link>
              </Button>
              {canManage && (
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Сохранение..." : "Сохранить паспорт"}
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="surface-card rounded-3xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Реквизиты компании</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-slate-600">
              {companyLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {(company.headName || company.headPosition) && (
                <p>
                  Руководитель: {[company.headPosition, company.headName].filter(Boolean).join(" · ")}
                </p>
              )}
              {(company.signatoryName || company.signatoryPosition) && (
                <p>
                  Подписант: {[company.signatoryPosition, company.signatoryName].filter(Boolean).join(" · ")}
                </p>
              )}
              <p className="pt-2 text-xs text-slate-500">
                Реквизиты подтягиваются автоматически в паспорт лаборатории и редактируются в карточке компании.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
