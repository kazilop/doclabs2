import Link from "next/link";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { differenceInCalendarDays } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type CalItem = {
  id: string;
  expiryDate: Date;
  device: {
    id: string;
    name: string;
    serialNumber: string;
    company?: { name: string } | null;
  };
};

type CertItem = {
  id: string;
  expiryDate: Date;
  engineer: {
    id: string;
    fullName: string;
    company?: { name: string } | null;
  };
};

type Props = {
  calPreview: CalItem[];
  certPreview: CertItem[];
  showCompany: boolean;
};

export function ExpiringPreviewBlock({ calPreview, certPreview, showCompany }: Props) {
  if (calPreview.length === 0 && certPreview.length === 0) {
    return (
      <Card className="border-dashed border-emerald-200 bg-emerald-50/40 shadow-sm lg:col-span-2">
        <CardContent className="py-6 text-sm text-emerald-800 text-center">
          В ближайшие 30 дней нет истекающих поверок и удостоверений в выборке.
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {calPreview.length > 0 && (
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Скоро истекают поверки</CardTitle>
            <Link
              href="/reports"
              className="text-xs text-blue-600 hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              Все отчёты
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-2 text-sm">
              {calPreview.map((c) => (
                <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <Link href={`/devices/${c.device.id}`} className="font-medium text-slate-900 hover:underline">
                      {c.device.name}
                    </Link>
                    <span className="text-xs text-slate-500 font-mono ml-1">{c.device.serialNumber}</span>
                    {showCompany && c.device.company && (
                      <span className="block text-xs text-slate-400">{c.device.company.name}</span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="block whitespace-nowrap text-xs text-slate-600">
                      до {format(c.expiryDate, "d MMM yyyy", { locale: ru })}
                    </span>
                    <Badge
                      variant={differenceInCalendarDays(c.expiryDate, new Date()) <= 7 ? "warning" : "info"}
                      className="mt-1"
                    >
                      {differenceInCalendarDays(c.expiryDate, new Date()) <= 0
                        ? "Истекает сегодня"
                        : `${differenceInCalendarDays(c.expiryDate, new Date())} дн.`}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
      {certPreview.length > 0 && (
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Скоро истекают удостоверения</CardTitle>
            <Link
              href="/reports"
              className="text-xs text-blue-600 hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              Все отчёты
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-2 text-sm">
              {certPreview.map((c) => (
                <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <Link href={`/engineers/${c.engineer.id}`} className="font-medium text-slate-900 hover:underline">
                      {c.engineer.fullName}
                    </Link>
                    {showCompany && c.engineer.company && (
                      <span className="block text-xs text-slate-400">{c.engineer.company.name}</span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="block whitespace-nowrap text-xs text-slate-600">
                      до {format(c.expiryDate, "d MMM yyyy", { locale: ru })}
                    </span>
                    <Badge
                      variant={differenceInCalendarDays(c.expiryDate, new Date()) <= 7 ? "warning" : "info"}
                      className="mt-1"
                    >
                      {differenceInCalendarDays(c.expiryDate, new Date()) <= 0
                        ? "Истекает сегодня"
                        : `${differenceInCalendarDays(c.expiryDate, new Date())} дн.`}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </>
  );
}
