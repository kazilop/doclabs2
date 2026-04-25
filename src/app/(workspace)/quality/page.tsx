import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/app/page-header";
import { getEnterpriseOverview } from "@/lib/server/enterprise-actions";
import { ClipboardList, FileWarning, ShieldAlert, FileText, Truck, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

const links = [
  { href: "/quality/capa", title: "CAPA и несоответствия", desc: "Учёт отклонений, корректирующие действия", icon: FileWarning },
  { href: "/quality/audits", title: "Внутренние аудиты", desc: "План и результаты проверок лабораторий", icon: ClipboardList },
  { href: "/quality/documents", title: "Управляемые документы", desc: "СОП, методики, версии и сроки пересмотра", icon: FileText },
  { href: "/quality/suppliers", title: "Поставщики и подрядчики", desc: "Калибровочные лаборатории и услуги", icon: Truck },
  { href: "/quality/risks", title: "Реестр рисков", desc: "Риски по лабораториям и оборудованию", icon: ShieldAlert },
] as const;

export default async function QualityHubPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  const o = await getEnterpriseOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Управление качеством"
        title="Качество и соответствие"
        description="Модули для ISO/IEC 17025 и внутренних процедур: CAPA, аудиты, документы, поставщики, риски. Дальнейшее развитие — углубление полей и отчётов."
        meta={
          o
            ? [
                `CAPA не закрыто: ${o.capaOpen}`,
                `Аудиты в работе: ${o.auditsPlanned}`,
                `Документы к пересмотру (30 дн.): ${o.docsReview}`,
                `Риски открыты: ${o.risksOpen}`,
              ]
            : []
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map(({ href, title, desc, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="surface-card rounded-2xl border border-slate-200/80 p-5 transition hover:border-slate-300 hover:shadow-sm"
          >
            <Icon className="mb-3 h-8 w-8 text-slate-500" />
            <h2 className="font-semibold text-slate-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{desc}</p>
          </Link>
        ))}
      </div>
      <div className="surface-card rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 text-sm text-amber-950">
        <div className="flex items-start gap-2">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p>
            Раздел «План и сроки» вынесен в{" "}
            <Link href="/schedule" className="font-medium underline">
              Планирование
            </Link>
            . Заявки по ремонту СИ — в{" "}
            <Link href="/devices/maintenance" className="font-medium underline">
              Ремонт и неисправности
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
