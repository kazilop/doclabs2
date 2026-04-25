import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isSuperAdminWithoutCompany } from "@/lib/access";
import { addDays, subDays, differenceInDays } from "date-fns";
import { ExpiringPreviewBlock } from "@/components/dashboard/expiring-preview";
import { CabinetHero } from "@/components/cabinet/cabinet-hero";
import { AnimatedStatGrid, type StatItem } from "@/components/cabinet/animated-stat-grid";
import { resolveCabinetVariant, cabinetCopy } from "@/lib/cabinet-theme";
import { DashboardQuickActions } from "@/components/dashboard/quick-actions";
import { PlanUsageWidget } from "@/components/dashboard/plan-usage-widget";
import { TodayControlWidget } from "@/components/dashboard/today-control-widget";
import { TopProblemsWidget } from "@/components/dashboard/top-problems-widget";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const user = session.user;
  const now = new Date();
  const in30 = addDays(now, 30);
  const isPlatformSuper = isSuperAdminWithoutCompany(user);
  const variant = resolveCabinetVariant(user.role, isPlatformSuper);
  const copy = cabinetCopy[variant];

  if (isPlatformSuper) {
    const [companies, users, devices, laboratories, calibrations, engineers, calPreview, certPreview, movementMonth] =
      await Promise.all([
        prisma.company.count(),
        prisma.user.count(),
        prisma.device.count(),
        prisma.laboratory.count(),
        prisma.calibration.count({
          where: {
            expiryDate: { lte: in30, gte: now },
            status: { not: "EXPIRED" },
          },
        }),
        prisma.engineer.count(),
        prisma.calibration.findMany({
          where: {
            expiryDate: { lte: in30, gte: now },
            status: { not: "EXPIRED" },
          },
          include: {
            device: {
              select: {
                id: true,
                name: true,
                serialNumber: true,
                company: { select: { name: true } },
              },
            },
          },
          orderBy: { expiryDate: "asc" },
          take: 5,
        }),
        prisma.certificate.findMany({
          where: {
            expiryDate: { lte: in30, gte: now },
            status: { not: "EXPIRED" },
          },
          include: {
            engineer: {
              select: {
                id: true,
                fullName: true,
                company: { select: { name: true } },
              },
            },
          },
          orderBy: { expiryDate: "asc" },
          take: 5,
        }),
        prisma.movementLog.count({
          where: { date: { gte: subDays(now, 30) } },
        }),
      ]);

    const stats: StatItem[] = [
      { title: "Компании", value: companies, href: "/admin", link: "Управление", hint: "Активные компании на платформе" },
      { title: "Пользователи", value: users, hint: "Все учётные записи по системе" },
      { title: "Лаборатории", value: laboratories, hint: "Суммарно по всем тенантам" },
      { title: "Средства измерения", value: devices, href: "/devices", link: "Реестр", hint: "Полный парк СИ" },
      { title: "Специалисты", value: engineers, href: "/engineers", link: "Список", hint: "Карточки и профили" },
      { title: "Поверки ≤ 30 дн.", value: calibrations, href: "/reports", link: "Отчёты", hint: "Нужны действия в ближайший месяц" },
      { title: "Движения за 30 дн.", value: movementMonth, href: "/activity", link: "Журнал", hint: "Выдачи, возвраты и изменения" },
    ];

    return (
      <div className="space-y-8">
        <CabinetHero
          variant={variant}
          title={copy.title}
          subtitle={copy.subtitle}
          badge={copy.badge}
        />
        <AnimatedStatGrid variant={variant} items={stats} />
        <DashboardQuickActions
          actions={["devices", "engineers", "quality", "schedule", "reports", "activity"]}
        />
        <div className="animate-fade-slide-up animate-delay-1 space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <ExpiringPreviewBlock calPreview={calPreview} certPreview={certPreview} showCompany />
          </div>
        </div>
      </div>
    );
  }

  if (!user.companyId) {
    redirect("/forbidden");
  }
  const scope = { companyId: user.companyId };
  const company = user.companyId
    ? await prisma.company.findUnique({
        where: { id: user.companyId },
        select: {
          name: true,
          servicePlan: true,
          maxLaboratories: true,
          maxDevices: true,
          maxEngineers: true,
        },
      })
    : null;

  const engineerMatchOr: ({ userId: string } | { email: string })[] = [];
  if (user.id) engineerMatchOr.push({ userId: user.id });
  if (user.email) engineerMatchOr.push({ email: user.email });
  const engineerProfile =
    user.role === "ENGINEER" && user.companyId && engineerMatchOr.length > 0
      ? await prisma.engineer.findFirst({
          where: { companyId: user.companyId, OR: engineerMatchOr },
          select: { id: true, fullName: true },
        })
      : null;

  const [
    labs,
    devices,
    engineers,
    calExpiring,
    certExpiring,
    calPreview,
    certPreview,
    movementMonth,
    myOnHand,
    myCertSoon,
  ] = await Promise.all([
    prisma.laboratory.count({ where: scope }),
    prisma.device.count({ where: scope }),
    prisma.engineer.count({ where: scope }),
    prisma.calibration.count({
      where: {
        device: scope,
        expiryDate: { lte: in30, gte: now },
        status: { not: "EXPIRED" },
      },
    }),
    prisma.certificate.count({
      where: {
        engineer: scope,
        expiryDate: { lte: in30, gte: now },
        status: { not: "EXPIRED" },
      },
    }),
    prisma.calibration.findMany({
      where: {
        device: scope,
        expiryDate: { lte: in30, gte: now },
        status: { not: "EXPIRED" },
      },
      include: {
        device: { select: { id: true, name: true, serialNumber: true } },
      },
      orderBy: { expiryDate: "asc" },
      take: 5,
    }),
    prisma.certificate.findMany({
      where: {
        engineer: scope,
        expiryDate: { lte: in30, gte: now },
        status: { not: "EXPIRED" },
      },
      include: {
        engineer: { select: { id: true, fullName: true } },
      },
      orderBy: { expiryDate: "asc" },
      take: 5,
    }),
    user.companyId
      ? prisma.movementLog.count({
          where: {
            companyId: user.companyId,
            date: { gte: subDays(now, 30) },
          },
        })
      : Promise.resolve(0),
    engineerProfile
      ? prisma.engineerDeviceAssignment.count({
          where: { engineerId: engineerProfile.id, returnedAt: null },
        })
      : Promise.resolve(0),
    engineerProfile
      ? prisma.certificate.count({
          where: {
            engineerId: engineerProfile.id,
            expiryDate: { lte: in30, gte: now },
            status: { not: "EXPIRED" },
          },
        })
      : Promise.resolve(0),
  ]);

  const in7 = addDays(now, 7);

  /* ── Extra data for new widgets ─────────── */
  const [
    todayCals,
    todayCerts,
    expiredCals,
    expiredCerts,
  ] = await Promise.all([
    prisma.calibration.findMany({
      where: { device: scope, expiryDate: { lte: in7, gte: now }, status: { not: "EXPIRED" } },
      include: { device: { select: { id: true, name: true, serialNumber: true } } },
      orderBy: { expiryDate: "asc" },
      take: 10,
    }),
    prisma.certificate.findMany({
      where: { engineer: scope, expiryDate: { lte: in7, gte: now }, status: { not: "EXPIRED" } },
      include: { engineer: { select: { id: true, fullName: true, position: true } } },
      orderBy: { expiryDate: "asc" },
      take: 10,
    }),
    prisma.calibration.findMany({
      where: { device: scope, status: "EXPIRED" },
      include: { device: { select: { id: true, name: true, serialNumber: true } } },
      orderBy: { expiryDate: "desc" },
      take: 5,
    }),
    prisma.certificate.findMany({
      where: { engineer: scope, status: "EXPIRED" },
      include: { engineer: { select: { id: true, fullName: true, position: true } } },
      orderBy: { expiryDate: "desc" },
      take: 5,
    }),
  ]);

  const companyLine = company
    ? `${company.name} · план ${company.servicePlan}; лимиты: ${company.maxLaboratories} лаб., ${company.maxDevices} СИ, ${company.maxEngineers} спец.`
    : null;

  const usageLine = company
    ? `Занято: ${labs}/${company.maxLaboratories} лаб., ${devices}/${company.maxDevices} СИ, ${engineers}/${company.maxEngineers} спец.`
    : null;

  const engineerHint =
    user.role === "ENGINEER" && engineerProfile
      ? `Персональные счётчики привязаны к карточке специалиста: ${engineerProfile.fullName}.`
      : user.role === "ENGINEER" && !engineerProfile
        ? "Чтобы видеть «Мои СИ» и «Мои удостоверения», привяжите учётную запись к карточке специалиста или укажите в карточке тот же email, что у входа."
        : null;

  const detailLine = [usageLine, engineerHint].filter(Boolean).join(" ") || null;

  let stats: StatItem[];

  if (variant === "lab_chief") {
    stats = [
      { title: "Лаборатории", value: labs, href: "/laboratories", link: "Открыть" },
      { title: "Средства измерения", value: devices, href: "/devices", link: "Реестр", hint: "Текущий парк компании" },
      { title: "Специалисты", value: engineers, href: "/engineers", link: "Список", hint: "Кадровый состав и привязки" },
      {
        title: "Поверки (скоро истекают)",
        value: calExpiring,
        href: "/reports",
        link: "Детали",
        hint: "Нужны действия по СИ",
      },
      {
        title: "Удостоверения (скоро истекают)",
        value: certExpiring,
        href: "/reports",
        link: "Детали",
        hint: "Проверка по специалистам",
      },
      { title: "Движения за 30 дн.", value: movementMonth, href: "/activity", link: "Журнал", hint: "Последние операции по СИ" },
    ];
  } else if (variant === "engineer") {
    stats = [
      ...(engineerProfile
        ? [
            {
              title: "Мои СИ на руках",
              value: myOnHand,
              href: `/engineers/${engineerProfile.id}`,
              link: "Открыть профиль",
              hint: "Актуально по вашей карточке",
            } as StatItem,
            {
              title: "Мои удостоверения (≤ 30 дн.)",
              value: myCertSoon,
              href: `/engineers/${engineerProfile.id}`,
              link: "Удостоверения",
              hint: "Проверьте сроки продления",
            },
          ]
        : []),
      { title: "Лаборатории компании", value: labs, href: "/laboratories", link: "Список", hint: "Все доступные лаборатории" },
      { title: "Средства измерения в реестре", value: devices, href: "/devices", link: "Реестр", hint: "Полный список СИ компании" },
      {
        title: "Поверки (компания, ≤ 30 дн.)",
        value: calExpiring,
        href: "/reports",
        link: "Отчёты",
        hint: "Сроки по средствам измерения",
      },
      {
        title: "Удостоверения (компания, ≤ 30 дн.)",
        value: certExpiring,
        href: "/reports",
        link: "Отчёты",
        hint: "Сроки по кадровым удостоверениям",
      },
      { title: "События за 30 дн.", value: movementMonth, href: "/activity", link: "Журнал", hint: "Свежие выдачи и возвраты" },
    ];
  } else {
    stats = [
      { title: "Лаборатории", value: labs, href: "/laboratories", link: "Открыть", hint: "Структура подразделений компании" },
      { title: "Средства измерения", value: devices, href: "/devices", link: "Реестр", hint: "Наличие и статусы СИ" },
      { title: "Специалисты", value: engineers, href: "/engineers", link: "Список", hint: "Кадры и удостоверения" },
      {
        title: "Поверки (скоро истекают)",
        value: calExpiring,
        href: "/reports",
        link: "Детали",
        hint: "Проверьте приоритетные записи",
      },
      {
        title: "Удостоверения (скоро истекают)",
        value: certExpiring,
        href: "/reports",
        link: "Детали",
        hint: "Контроль допуска сотрудников",
      },
      { title: "Движения за 30 дн.", value: movementMonth, href: "/activity", link: "Журнал", hint: "История операций по СИ" },
    ];
  }

  const subtitle =
    user.role === "ENGINEER" && engineerProfile
      ? `${copy.subtitle} Счётчики «Мои…» относятся к вашей карточке специалиста.`
      : copy.subtitle;

  /* Build today-control items */
  const todayItems = [
    ...todayCals.map((c) => ({
      id: c.device.id,
      label: c.device.name,
      subLabel: `Поверка · ${c.device.serialNumber}`,
      type: "device" as const,
      expiryDate: c.expiryDate.toISOString(),
      daysLeft: differenceInDays(c.expiryDate, now),
    })),
    ...todayCerts.map((c) => ({
      id: c.engineer.id,
      label: c.engineer.fullName,
      subLabel: `Удостоверение · ${c.engineer.position ?? "Специалист"}`,
      type: "engineer" as const,
      expiryDate: c.expiryDate.toISOString(),
      daysLeft: differenceInDays(c.expiryDate, now),
    })),
  ].sort((a, b) => a.daysLeft - b.daysLeft);

  const problemDevices = expiredCals.map((c) => ({
    id: c.device.id,
    name: c.device.name,
    serialNumber: c.device.serialNumber,
    issue: "Поверка просрочена",
    severity: "critical" as const,
  }));

  const problemEngineers = expiredCerts.map((c) => ({
    id: c.engineer.id,
    fullName: c.engineer.fullName,
    position: c.engineer.position,
    issue: "Удостоверение просрочено",
    severity: "critical" as const,
  }));

  return (
    <div className="space-y-6">
      <CabinetHero
        variant={variant}
        title={copy.title}
        subtitle={subtitle}
        badge={copy.badge}
        companyLine={companyLine}
        detailLine={detailLine}
      />
      <AnimatedStatGrid variant={variant} items={stats} />
      <DashboardQuickActions
        actions={
          variant === "engineer"
            ? ["devices", "laboratories", "quality", "schedule", "reports", "activity"]
            : ["devices", "engineers", "laboratories", "quality", "schedule", "reports"]
        }
      />
      {/* New widgets row */}
      <div className="animate-fade-slide-up animate-delay-1 grid gap-4 lg:grid-cols-3">
        <TodayControlWidget items={todayItems} />
        <TopProblemsWidget devices={problemDevices} engineers={problemEngineers} />
        {company && (
          <PlanUsageWidget
            companyName={company.name}
            servicePlan={company.servicePlan}
            labs={{ used: labs, max: company.maxLaboratories }}
            devices={{ used: devices, max: company.maxDevices }}
            engineers={{ used: engineers, max: company.maxEngineers }}
          />
        )}
      </div>
      <div className="animate-fade-slide-up animate-delay-2 space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <ExpiringPreviewBlock calPreview={calPreview} certPreview={certPreview} showCompany={false} />
        </div>
      </div>
    </div>
  );
}
