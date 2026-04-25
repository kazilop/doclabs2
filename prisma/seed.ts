import { hash } from "bcryptjs";
import { addDays, startOfDay, subDays } from "date-fns";
import {
  Prisma,
  PrismaClient,
  UserRole,
  type CalibrationStatus,
  type CertificateStatus,
  type DeviceStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

const SEED_COMPANY_NAME = "DocLabs — демо-кабинет";
/** Email кабинета: сначала наполняем компанию этого пользователя (например ООО Серега). */
const TARGET_CABINET_EMAIL = process.env.SEED_TARGET_EMAIL ?? "sss@mail.ru";
/** Пароль только для синтетического демо-пользователя (ветка без существующего аккаунта). */
const SYNTHETIC_DEMO_PASSWORD = "Demo123!";

function calStatus(expiry: Date, now = new Date()): CalibrationStatus {
  const exp = startOfDay(expiry);
  const today = startOfDay(now);
  if (exp < today) return "EXPIRED";
  if (exp <= addDays(today, 30)) return "EXPIRING";
  return "VALID";
}

function certStatus(expiry: Date, now = new Date()): CertificateStatus {
  return calStatus(expiry, now) as unknown as CertificateStatus;
}

async function assertDoclabsTables() {
  try {
    await prisma.$queryRaw`SELECT 1 FROM "User" LIMIT 1`;
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2021") {
      console.error(`
В базе нет таблиц DocLabs. Проверьте DATABASE_URL (лучше отдельная БД, не другие проекты).

Один раз выполните:
  npx prisma migrate deploy

Или только для разработки:
  npx prisma db push

Затем:
  npx prisma db seed
`);
      process.exit(1);
    }
    throw e;
  }
}

async function seedSuperAdmin(passwordHash: string) {
  const superAdminEmail = "superadmin@doclabs.ru";
  await prisma.user.upsert({
    where: { email: superAdminEmail },
    update: { role: UserRole.SUPER_ADMIN, isActive: true },
    create: {
      email: superAdminEmail,
      name: "Super Admin",
      role: UserRole.SUPER_ADMIN,
      passwordHash,
      isActive: true,
    },
  });
  return superAdminEmail;
}

/** Лаборатории, СИ, поверки, специалисты, удостоверения, выдачи, журнал. */
async function seedCompanyInventory(
  companyId: string,
  movementUserId: string | null,
  now: Date
) {
  const labElectro = await prisma.laboratory.create({
    data: {
      companyId,
      name: "Электроизмерительная лаборатория №1",
      type: "LNK",
      customTypeName: null,
      location: "Москва, ул. Примерная, д. 1",
    },
  });

  const labField = await prisma.laboratory.create({
    data: {
      companyId,
      name: "Выездная поверочная площадка",
      type: "ELECTRO_LAB",
      customTypeName: "Передвижной комплекс",
      location: "Складской терминал, зона В",
    },
  });

  await prisma.laboratoryPassport.createMany({
    data: [
      {
        laboratoryId: labElectro.id,
        passportProfile: "ACCREDITATION",
        labCode: "ЛНК-01",
        departmentName: "Метрологическая служба",
        headName: "Сидоров Алексей Викторович",
        headPosition: "Начальник лаборатории",
        responsibleName: "Козлова Марина Игоревна",
        responsiblePosition: "Ведущий инженер",
        createdBasis: "Приказ о создании лаборатории №15 от 12.01.2024",
        scopeDescription: "Поверка и контроль средств измерения, внутренние метрологические работы.",
        methodsAndStandards: "ГОСТ ISO/IEC 17025-2019, внутренние методики и эксплуатационная документация.",
        roomsSummary: "Испытательное помещение №2, зона подготовки, шкаф для хранения СИ.",
        environmentConditions: "Температура 20±5 C, влажность не более 80%, доступ ограничен.",
        equipmentNotes: "Основное оснащение подтверждается привязанными СИ и записями о поверке.",
        qualityDocuments: "Руководство по качеству, перечень методик, журнал внутренних проверок.",
        approvedAt: subDays(now, 90),
        passportVersion: "1.0",
        notes: "Шаблон для аккредитационного профиля.",
      },
      {
        laboratoryId: labField.id,
        passportProfile: "ETL",
        labCode: "ЭТЛ-02",
        departmentName: "Выездная служба",
        headName: "Николаев Дмитрий Павлович",
        headPosition: "Руководитель ЭТЛ",
        responsibleName: "Орлова Елена Сергеевна",
        responsiblePosition: "Старший поверитель",
        createdBasis: "Положение об ЭТЛ от 02.02.2024",
        scopeDescription: "Электроизмерения и выездные испытания электроустановок потребителей.",
        methodsAndStandards: "ПТЭЭП, ПУЭ, внутренние инструкции по электроизмерениям.",
        roomsSummary: "Передвижной комплекс и место хранения оборудования на складе.",
        environmentConditions: "Выездной режим работ, хранение в защищённой зоне, контроль доступа.",
        equipmentNotes: "Выездные приборы, переносные измерительные комплексы и поверенные вспомогательные средства.",
        qualityDocuments: "Положение об ЭТЛ, журналы инструктажа и контроля состояния приборов.",
        registrationNumber: "ЭТЛ-77-2026-001",
        registrationIssuedBy: "Территориальный орган надзора",
        registrationIssuedAt: subDays(now, 120),
        registrationValidUntil: addDays(now, 365 * 3),
        approvedAt: subDays(now, 60),
        passportVersion: "1.0",
        notes: "Шаблон для электролаборатории.",
      },
    ],
  });

  type DevSeed = {
    name: string;
    model: string;
    serial: string;
    manufacturer: string;
    type: string;
    status: DeviceStatus;
    calExpiries: Date[];
  };

  const deviceDefs: DevSeed[] = [
    {
      name: "Мультиметр цифровой",
      model: "87V MAX",
      serial: "DEMO-SN-0001",
      manufacturer: "Fluke",
      type: "Измерение УПТ",
      status: "ACTIVE",
      calExpiries: [addDays(now, 200), subDays(now, 400)],
    },
    {
      name: "Осциллограф",
      model: "DSOX1204G",
      serial: "DEMO-SN-0002",
      manufacturer: "Keysight",
      type: "Регистрация сигналов",
      status: "ACTIVE",
      calExpiries: [addDays(now, 18)],
    },
    {
      name: "Калибратор процессов",
      model: "754",
      serial: "DEMO-SN-0003",
      manufacturer: "Fluke",
      type: "Калибровка",
      status: "IN_REPAIR",
      calExpiries: [subDays(now, 5)],
    },
    {
      name: "Мегомметр",
      model: "MIT515",
      serial: "DEMO-SN-0004",
      manufacturer: "Megger",
      type: "Изоляция",
      status: "RENTED",
      calExpiries: [addDays(now, 90)],
    },
    {
      name: "LCR-метр",
      model: "E4980AL",
      serial: "DEMO-SN-0005",
      manufacturer: "Keysight",
      type: "RLC",
      status: "ACTIVE",
      calExpiries: [addDays(now, 365)],
    },
    {
      name: "Ваттметр прецизионный",
      model: "WT3000E",
      serial: "DEMO-SN-0006",
      manufacturer: "Yokogawa",
      type: "Мощность",
      status: "PRESERVED",
      calExpiries: [subDays(now, 60)],
    },
    {
      name: "Генератор сигналов",
      model: "33622A",
      serial: "DEMO-SN-0007",
      manufacturer: "Keysight",
      type: "Источник",
      status: "ACTIVE",
      calExpiries: [addDays(now, 120)],
    },
    {
      name: "Анализатор спектра (списан)",
      model: "N9322C",
      serial: "DEMO-SN-0008",
      manufacturer: "Keysight",
      type: "Спектр",
      status: "RETIRED",
      calExpiries: [subDays(now, 400)],
    },
  ];

  const deviceRows: { id: string; status: DeviceStatus }[] = [];

  for (const d of deviceDefs) {
    const dev = await prisma.device.create({
      data: {
        companyId,
        name: d.name,
        model: d.model,
        serialNumber: d.serial,
        manufacturer: d.manufacturer,
        type: d.type,
        status: d.status,
        photoUrl: null,
      },
    });
    deviceRows.push({ id: dev.id, status: d.status });

    let i = 0;
    for (const exp of d.calExpiries) {
      const date = subDays(exp, 365 + i * 30);
      const status = calStatus(exp, now);
      await prisma.calibration.create({
        data: {
          deviceId: dev.id,
          date,
          expiryDate: exp,
          certificateNumber: `СК-${d.serial.slice(-4)}-${2020 + i}`,
          fileUrl: "https://example.com/cert-placeholder.pdf",
          status,
        },
      });
      i += 1;
    }
  }

  const [d0, d1, d2, d3, d4, d5, , d7] = deviceRows;

  await prisma.laboratoryDevice.createMany({
    data: [
      { laboratoryId: labElectro.id, deviceId: d0.id },
      { laboratoryId: labElectro.id, deviceId: d1.id },
      { laboratoryId: labElectro.id, deviceId: d2.id },
      { laboratoryId: labField.id, deviceId: d3.id },
      { laboratoryId: labField.id, deviceId: d4.id },
    ],
  });

  const eng1 = await prisma.engineer.create({
    data: {
      companyId,
      fullName: "Сидоров Алексей Викторович",
      position: "Инженер по метрологии",
      email: "sidorov@demo-metrology.test",
      phone: "+7 900 111-22-33",
    },
  });

  const eng2 = await prisma.engineer.create({
    data: {
      companyId,
      fullName: "Козлова Марина Игоревна",
      position: "Ведущий инженер",
      email: "kozlova@demo-metrology.test",
      phone: "+7 900 222-33-44",
    },
  });

  const eng3 = await prisma.engineer.create({
    data: {
      companyId,
      fullName: "Николаев Дмитрий Павлович",
      position: "Выездной специалист",
      email: "nikolaev@demo-metrology.test",
      phone: "+7 900 333-44-55",
    },
  });

  const eng4 = await prisma.engineer.create({
    data: {
      companyId,
      fullName: "Орлова Елена Сергеевна",
      position: "Старший поверитель",
      email: "orlova@demo-metrology.test",
      phone: "+7 900 444-55-66",
    },
  });

  await prisma.laboratoryEngineer.createMany({
    data: [
      { laboratoryId: labElectro.id, engineerId: eng1.id },
      { laboratoryId: labElectro.id, engineerId: eng2.id },
      { laboratoryId: labField.id, engineerId: eng3.id },
      { laboratoryId: labField.id, engineerId: eng4.id },
    ],
  });

  const certExpiries: { engId: string; type: string; num: string; exp: Date }[] = [
    { engId: eng1.id, type: "Поверитель", num: "УД-2024-001", exp: addDays(now, 240) },
    { engId: eng1.id, type: "Электробезопасность", num: "ЭБ-7788", exp: addDays(now, 12) },
    { engId: eng2.id, type: "Поверитель", num: "УД-2023-442", exp: subDays(now, 20) },
    { engId: eng3.id, type: "Поверитель", num: "УД-2025-010", exp: addDays(now, 300) },
    { engId: eng4.id, type: "Радиационный контроль", num: "РК-991", exp: addDays(now, 45) },
  ];

  for (const c of certExpiries) {
    await prisma.certificate.create({
      data: {
        engineerId: c.engId,
        type: c.type,
        number: c.num,
        issueDate: subDays(c.exp, 365),
        expiryDate: c.exp,
        fileUrl: "https://example.com/ud-placeholder.pdf",
        status: certStatus(c.exp, now),
      },
    });
  }

  await prisma.engineerDeviceAssignment.create({
    data: {
      companyId,
      engineerId: eng1.id,
      deviceId: d3.id,
      issuedAt: subDays(now, 3),
      returnedAt: null,
      comment: "Выдан для выездных работ",
    },
  });

  await prisma.engineerDeviceAssignment.create({
    data: {
      companyId,
      engineerId: eng2.id,
      deviceId: d1.id,
      issuedAt: subDays(now, 40),
      returnedAt: subDays(now, 5),
      comment: "Внутренняя поверка стенда",
    },
  });

  const movementRows = [
    {
      deviceId: d3.id,
      companyId,
      userId: movementUserId,
      action: "ISSUED" as const,
      targetType: "ENGINEER" as const,
      targetId: eng1.id,
      targetLabel: eng1.fullName,
      date: subDays(now, 3),
      comment: "Выдача на объект",
    },
    {
      deviceId: d2.id,
      companyId,
      userId: movementUserId,
      action: "SEND_TO_REPAIR" as const,
      targetType: "OTHER" as const,
      targetLabel: "Сервисный центр",
      date: subDays(now, 7),
      comment: "Диагностика",
    },
    {
      deviceId: d5.id,
      companyId,
      userId: movementUserId,
      action: "PRESERVE" as const,
      targetType: "STORAGE" as const,
      targetLabel: "Склад №2",
      date: subDays(now, 14),
      comment: "Резерв",
    },
    {
      deviceId: d7.id,
      companyId,
      userId: movementUserId,
      action: "WRITE_OFF" as const,
      targetType: "OTHER" as const,
      targetLabel: "Списание",
      date: subDays(now, 90),
      comment: "Моральный износ",
    },
  ];

  for (const row of movementRows) {
    await prisma.movementLog.create({
      data: {
        deviceId: row.deviceId,
        companyId: row.companyId,
        userId: row.userId ?? undefined,
        action: row.action,
        targetType: row.targetType,
        targetId: row.targetId,
        targetLabel: row.targetLabel,
        date: row.date,
        comment: row.comment,
      },
    });
  }
}

async function main() {
  await assertDoclabsTables();

  const syntheticHash = await hash(SYNTHETIC_DEMO_PASSWORD, 12);
  const now = new Date();

  const superAdminEmail = await seedSuperAdmin(syntheticHash);

  const cabinetUser = await prisma.user.findFirst({
    where: {
      email: { equals: TARGET_CABINET_EMAIL, mode: "insensitive" },
    },
    select: { id: true, email: true, companyId: true },
  });

  let company: { id: string; name: string };
  let movementUserId: string | null = null;
  let cabinetMode: "existing_user" | "synthetic_demo" = "synthetic_demo";

  if (cabinetUser?.companyId) {
    const c = await prisma.company.findUnique({
      where: { id: cabinetUser.companyId },
    });
    if (!c) throw new Error("У пользователя указана несуществующая компания");
    company = { id: c.id, name: c.name };
    movementUserId = cabinetUser.id;
    cabinetMode = "existing_user";

    await prisma.company.update({
      where: { id: c.id },
      data: {
        maxLaboratories: Math.max(c.maxLaboratories, 10),
        maxDevices: Math.max(c.maxDevices, 500),
        maxEngineers: Math.max(c.maxEngineers, 50),
        enabledLabTypesCsv:
          c.enabledLabTypesCsv.includes("ELECTRO_LAB") && c.enabledLabTypesCsv.includes("OTHER")
            ? c.enabledLabTypesCsv
            : "LNK,ELECTRO_LAB,OTHER",
      },
    });
    await prisma.companyDocumentProfile.upsert({
      where: { companyId: c.id },
      update: {
        ogrn: "1027700000001",
        website: "https://doclabs.ru",
        legalAddress: "109000, г. Москва, ул. Примерная, д. 1",
        postalAddress: "109000, г. Москва, ул. Примерная, д. 1",
        headName: "Петров Сергей Иванович",
        headPosition: "Генеральный директор",
        signatoryName: "Петров Сергей Иванович",
        signatoryPosition: "Генеральный директор",
      },
      create: {
        companyId: c.id,
        ogrn: "1027700000001",
        website: "https://doclabs.ru",
        legalAddress: "109000, г. Москва, ул. Примерная, д. 1",
        postalAddress: "109000, г. Москва, ул. Примерная, д. 1",
        headName: "Петров Сергей Иванович",
        headPosition: "Генеральный директор",
        signatoryName: "Петров Сергей Иванович",
        signatoryPosition: "Генеральный директор",
      },
    });
  } else {
    let demoCo = await prisma.company.findFirst({
      where: { name: SEED_COMPANY_NAME },
    });

    if (!demoCo) {
      demoCo = await prisma.company.create({
        data: {
          name: SEED_COMPANY_NAME,
          legalName: "ООО «Демо-Метрология»",
          inn: "7700000001",
          kpp: "770001001",
          email: "office@demo-metrology.test",
          phone: "+7 (495) 000-00-00",
          servicePlan: "PRO",
          maxLaboratories: 10,
          maxDevices: 500,
          maxEngineers: 50,
          enabledLabTypesCsv: "LNK,ELECTRO_LAB,OTHER",
          documentProfile: {
            create: {
              ogrn: "1027700000001",
              website: "https://doclabs.ru",
              legalAddress: "109000, г. Москва, ул. Примерная, д. 1",
              postalAddress: "109000, г. Москва, ул. Примерная, д. 1",
              headName: "Петров Сергей Иванович",
              headPosition: "Генеральный директор",
              signatoryName: "Петров Сергей Иванович",
              signatoryPosition: "Генеральный директор",
            },
          },
        },
      });
    }

    company = { id: demoCo.id, name: demoCo.name };
    await prisma.companyDocumentProfile.upsert({
      where: { companyId: demoCo.id },
      update: {
        ogrn: "1027700000001",
        website: "https://doclabs.ru",
        legalAddress: "109000, г. Москва, ул. Примерная, д. 1",
        postalAddress: "109000, г. Москва, ул. Примерная, д. 1",
        headName: "Петров Сергей Иванович",
        headPosition: "Генеральный директор",
        signatoryName: "Петров Сергей Иванович",
        signatoryPosition: "Генеральный директор",
      },
      create: {
        companyId: demoCo.id,
        ogrn: "1027700000001",
        website: "https://doclabs.ru",
        legalAddress: "109000, г. Москва, ул. Примерная, д. 1",
        postalAddress: "109000, г. Москва, ул. Примерная, д. 1",
        headName: "Петров Сергей Иванович",
        headPosition: "Генеральный директор",
        signatoryName: "Петров Сергей Иванович",
        signatoryPosition: "Генеральный директор",
      },
    });

    if (cabinetUser && !cabinetUser.companyId) {
      await prisma.user.update({
        where: { id: cabinetUser.id },
        data: {
          companyId: demoCo.id,
          role: UserRole.COMPANY_ADMIN,
        },
      });
      movementUserId = cabinetUser.id;
      cabinetMode = "existing_user";
    } else if (!cabinetUser) {
      const emailNorm = TARGET_CABINET_EMAIL.trim().toLowerCase();
      await prisma.user.create({
        data: {
          email: emailNorm,
          name: "Администратор демо",
          role: UserRole.COMPANY_ADMIN,
          companyId: demoCo.id,
          passwordHash: syntheticHash,
          isActive: true,
        },
      });
      const u = await prisma.user.findUnique({ where: { email: emailNorm } });
      movementUserId = u?.id ?? null;
      cabinetMode = "synthetic_demo";
    } else {
      throw new Error("Неконсистентное состояние: пользователь с компанией попал в ветку синтетического демо");
    }
  }

  const existingDevices = await prisma.device.count({
    where: { companyId: company.id },
  });
  if (existingDevices > 0) {
    console.log("Super admin:", superAdminEmail, "/", SYNTHETIC_DEMO_PASSWORD);
    console.log(
      `Кабинет ${TARGET_CABINET_EMAIL}: компания «${company.name}» уже содержит средства измерения — наполнение пропущено.`
    );
    return;
  }

  await seedCompanyInventory(company.id, movementUserId, now);

  console.log("Super admin:", superAdminEmail, "/", SYNTHETIC_DEMO_PASSWORD);
  if (cabinetMode === "existing_user") {
    console.log(
      `Добавлены тестовые данные в вашу компанию «${company.name}» (аккаунт ${TARGET_CABINET_EMAIL}). Пароль не менялись.`
    );
  } else {
    console.log(
      `Синтетический демо-кабинет: ${TARGET_CABINET_EMAIL.toLowerCase()} / ${SYNTHETIC_DEMO_PASSWORD} — компания «${company.name}».`
    );
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
