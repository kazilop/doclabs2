import { addDays, subDays } from "date-fns";
import { PrismaClient, type CertificateStatus, type CalibrationStatus, type DeviceStatus } from "@prisma/client";

const prisma = new PrismaClient();

const TARGET_EMAIL = (process.env.SHOWCASE_EMAIL ?? "artem@mail.ru").trim().toLowerCase();
const TARGET_COMPANY_NAME = process.env.SHOWCASE_COMPANY_NAME ?? "ООО Артем";

type EngineerSeed = {
  fullName: string;
  position: string;
  email: string;
  phone: string;
};

type DeviceSeed = {
  name: string;
  model: string;
  serial: string;
  manufacturer: string;
  type: string;
  manufactureYear: number;
  status: DeviceStatus;
  calibrationOffsetsDays: number[];
};

const engineerSeeds: EngineerSeed[] = [
  { fullName: "Артемьев Сергей Олегович", position: "Главный метролог", email: "artemyev@artem-lab.ru", phone: "+7 901 100-00-01" },
  { fullName: "Киселева Анна Викторовна", position: "Ведущий инженер-метролог", email: "kiseleva@artem-lab.ru", phone: "+7 901 100-00-02" },
  { fullName: "Логинов Павел Андреевич", position: "Инженер-электроизмеритель", email: "loginov@artem-lab.ru", phone: "+7 901 100-00-03" },
  { fullName: "Соколова Марина Ильинична", position: "Инженер по качеству", email: "sokolova@artem-lab.ru", phone: "+7 901 100-00-04" },
  { fullName: "Дьяков Игорь Сергеевич", position: "Инженер-поверитель", email: "dyakov@artem-lab.ru", phone: "+7 901 100-00-05" },
  { fullName: "Романова Ольга Петровна", position: "Специалист по НК", email: "romanova@artem-lab.ru", phone: "+7 901 100-00-06" },
  { fullName: "Титов Максим Евгеньевич", position: "Инженер по виброконтролю", email: "titov@artem-lab.ru", phone: "+7 901 100-00-07" },
  { fullName: "Громов Никита Александрович", position: "Инженер по электробезопасности", email: "gromov@artem-lab.ru", phone: "+7 901 100-00-08" },
  { fullName: "Власова Елена Дмитриевна", position: "Инженер по радиационному контролю", email: "vlasova@artem-lab.ru", phone: "+7 901 100-00-09" },
  { fullName: "Миронов Денис Валерьевич", position: "Выездной инженер", email: "mironov@artem-lab.ru", phone: "+7 901 100-00-10" },
];

const deviceSeeds: DeviceSeed[] = [
  { name: "Мультиметр цифровой", model: "Fluke 87V MAX", serial: "ART-SN-0001", manufacturer: "Fluke", type: "Электроизмерения", manufactureYear: 2021, status: "ACTIVE", calibrationOffsetsDays: [180, -190] },
  { name: "Калибратор процессов", model: "Fluke 754", serial: "ART-SN-0002", manufacturer: "Fluke", type: "Калибровка", manufactureYear: 2020, status: "IN_REPAIR", calibrationOffsetsDays: [-15] },
  { name: "Осциллограф", model: "Keysight DSOX1204G", serial: "ART-SN-0003", manufacturer: "Keysight", type: "Диагностика сигналов", manufactureYear: 2022, status: "ACTIVE", calibrationOffsetsDays: [25] },
  { name: "Мегомметр", model: "MIT515", serial: "ART-SN-0004", manufacturer: "Megger", type: "Измерение изоляции", manufactureYear: 2021, status: "RENTED", calibrationOffsetsDays: [75] },
  { name: "LCR-метр", model: "E4980AL", serial: "ART-SN-0005", manufacturer: "Keysight", type: "Измерение RLC", manufactureYear: 2023, status: "ACTIVE", calibrationOffsetsDays: [320] },
  { name: "Ваттметр прецизионный", model: "WT3000E", serial: "ART-SN-0006", manufacturer: "Yokogawa", type: "Энергетические измерения", manufactureYear: 2019, status: "PRESERVED", calibrationOffsetsDays: [-90] },
  { name: "Генератор сигналов", model: "33622A", serial: "ART-SN-0007", manufacturer: "Keysight", type: "Генерация тестовых сигналов", manufactureYear: 2022, status: "ACTIVE", calibrationOffsetsDays: [95] },
  { name: "Анализатор спектра", model: "N9322C", serial: "ART-SN-0008", manufacturer: "Keysight", type: "Радиочастотный анализ", manufactureYear: 2018, status: "RETIRED", calibrationOffsetsDays: [-380] },
  { name: "Тепловизор", model: "Flir E8-XT", serial: "ART-SN-0009", manufacturer: "FLIR", type: "Тепловой контроль", manufactureYear: 2022, status: "ACTIVE", calibrationOffsetsDays: [210] },
  { name: "Шумомер", model: "Testo 816-1", serial: "ART-SN-0010", manufacturer: "Testo", type: "Акустический контроль", manufactureYear: 2021, status: "ACTIVE", calibrationOffsetsDays: [42] },
  { name: "Газоанализатор", model: "Drager X-am 2500", serial: "ART-SN-0011", manufacturer: "Drager", type: "Газовый контроль", manufactureYear: 2020, status: "ACTIVE", calibrationOffsetsDays: [15] },
  { name: "Виброметр", model: "Fluke 805 FC", serial: "ART-SN-0012", manufacturer: "Fluke", type: "Вибродиагностика", manufactureYear: 2021, status: "ACTIVE", calibrationOffsetsDays: [260] },
  { name: "Люксметр", model: "Testo 540", serial: "ART-SN-0013", manufacturer: "Testo", type: "Светотехнический контроль", manufactureYear: 2023, status: "ACTIVE", calibrationOffsetsDays: [132] },
  { name: "Тестер заземления", model: "CEM DT-5300B", serial: "ART-SN-0014", manufacturer: "CEM", type: "Контроль заземления", manufactureYear: 2019, status: "IN_REPAIR", calibrationOffsetsDays: [-5] },
  { name: "Пирометр", model: "Fluke 62 MAX+", serial: "ART-SN-0015", manufacturer: "Fluke", type: "Температурный контроль", manufactureYear: 2020, status: "ACTIVE", calibrationOffsetsDays: [88] },
  { name: "Клещи токоизмерительные", model: "Fluke 376 FC", serial: "ART-SN-0016", manufacturer: "Fluke", type: "Электроизмерения", manufactureYear: 2021, status: "ACTIVE", calibrationOffsetsDays: [170] },
  { name: "Манометр цифровой", model: "DPI 611", serial: "ART-SN-0017", manufacturer: "Druck", type: "Давление", manufactureYear: 2022, status: "ACTIVE", calibrationOffsetsDays: [12] },
  { name: "Камера эндоскопическая", model: "Bosch GIC 120", serial: "ART-SN-0018", manufacturer: "Bosch", type: "Визуальный контроль", manufactureYear: 2020, status: "PRESERVED", calibrationOffsetsDays: [300] },
  { name: "Тахометр", model: "Testo 465", serial: "ART-SN-0019", manufacturer: "Testo", type: "Контроль вращения", manufactureYear: 2021, status: "ACTIVE", calibrationOffsetsDays: [55] },
  { name: "Микроомметр", model: "Megger DLRO10", serial: "ART-SN-0020", manufacturer: "Megger", type: "Низкоомные измерения", manufactureYear: 2019, status: "ACTIVE", calibrationOffsetsDays: [-45] },
];

const methods = [
  "Визуально-измерительный контроль",
  "Электрические измерения до 1000 В",
  "Тепловой контроль",
  "Вибродиагностика",
  "Радиационный контроль",
  "Акустический контроль",
  "Контроль заземляющих устройств",
  "Поверка средств измерения давления",
];

function calibrationStatusFromExpiry(expiry: Date, now: Date): CalibrationStatus {
  if (expiry < now) return "EXPIRED";
  if (expiry <= addDays(now, 30)) return "EXPIRING";
  return "VALID";
}

function certificateStatusFromExpiry(expiry: Date, now: Date): CertificateStatus {
  if (expiry < now) return "EXPIRED";
  if (expiry <= addDays(now, 30)) return "EXPIRING";
  return "VALID";
}

async function ensureBaseTables() {
  await prisma.$queryRaw`SELECT 1 FROM "User" LIMIT 1`;
}

async function resolveCompanyForTargetUser() {
  const user = await prisma.user.findFirst({
    where: { email: { equals: TARGET_EMAIL, mode: "insensitive" } },
    select: { id: true, email: true, companyId: true, role: true },
  });
  if (!user) {
    throw new Error(`Пользователь ${TARGET_EMAIL} не найден`);
  }

  let companyId = user.companyId;
  if (!companyId) {
    const created = await prisma.company.create({
      data: {
        name: TARGET_COMPANY_NAME,
        legalName: "ООО «Артем Лаб»",
        inn: "7705123456",
        kpp: "770501001",
        email: "office@artem-lab.ru",
        phone: "+7 (495) 222-11-33",
        servicePlan: "PRO",
        maxLaboratories: 25,
        maxDevices: 1000,
        maxEngineers: 300,
        enabledLabTypesCsv: "LNK,ELECTRO_LAB,OTHER",
      },
    });
    companyId = created.id;
    await prisma.user.update({
      where: { id: user.id },
      data: { companyId: created.id, role: "COMPANY_ADMIN", isActive: true },
    });
  } else {
    await prisma.company.update({
      where: { id: companyId },
      data: {
        name: TARGET_COMPANY_NAME,
        servicePlan: "PRO",
        maxLaboratories: 25,
        maxDevices: 1000,
        maxEngineers: 300,
        enabledLabTypesCsv: "LNK,ELECTRO_LAB,OTHER",
      },
    });
    if (user.role !== "COMPANY_ADMIN") {
      await prisma.user.update({
        where: { id: user.id },
        data: { role: "COMPANY_ADMIN", isActive: true },
      });
    }
  }

  await prisma.companyDocumentProfile.upsert({
    where: { companyId },
    update: {
      ogrn: "1247700000000",
      website: "https://doclabs.ru",
      legalAddress: "г. Москва, ул. Демонстрационная, д. 10",
      postalAddress: "г. Москва, ул. Демонстрационная, д. 10",
      headName: "Артем Иванов",
      headPosition: "Генеральный директор",
      signatoryName: "Артем Иванов",
      signatoryPosition: "Генеральный директор",
    },
    create: {
      companyId,
      ogrn: "1247700000000",
      website: "https://doclabs.ru",
      legalAddress: "г. Москва, ул. Демонстрационная, д. 10",
      postalAddress: "г. Москва, ул. Демонстрационная, д. 10",
      headName: "Артем Иванов",
      headPosition: "Генеральный директор",
      signatoryName: "Артем Иванов",
      signatoryPosition: "Генеральный директор",
    },
  });

  return companyId;
}

async function ensureLaboratories(companyId: string) {
  const defs = [
    { name: "Лаборатория электроизмерений №1", type: "LNK" as const, location: "Корпус А" },
    { name: "Лаборатория неразрушающего контроля", type: "OTHER" as const, customTypeName: "НК", location: "Корпус Б" },
    { name: "Выездная электролаборатория", type: "ELECTRO_LAB" as const, location: "Автопарк" },
    { name: "Метрологический участок", type: "LNK" as const, location: "Корпус В" },
  ];

  const labs: { id: string; name: string }[] = [];
  for (const d of defs) {
    const existing = await prisma.laboratory.findFirst({
      where: { companyId, name: d.name },
      select: { id: true, name: true },
    });
    if (existing) {
      labs.push(existing);
      continue;
    }
    const created = await prisma.laboratory.create({
      data: {
        companyId,
        name: d.name,
        type: d.type,
        customTypeName: "customTypeName" in d ? d.customTypeName ?? null : null,
        location: d.location,
      },
      select: { id: true, name: true },
    });
    labs.push(created);
  }
  return labs;
}

async function ensureEngineers(companyId: string) {
  const engineers: { id: string; fullName: string }[] = [];
  for (const e of engineerSeeds) {
    const existing = await prisma.engineer.findFirst({
      where: { companyId, fullName: e.fullName },
      select: { id: true, fullName: true },
    });
    if (existing) {
      engineers.push(existing);
      continue;
    }
    const created = await prisma.engineer.create({
      data: {
        companyId,
        fullName: e.fullName,
        position: e.position,
        email: e.email,
        phone: e.phone,
      },
      select: { id: true, fullName: true },
    });
    engineers.push(created);
  }
  return engineers;
}

async function ensureDevices(companyId: string) {
  const devices: { id: string; serialNumber: string; status: DeviceStatus }[] = [];
  for (const d of deviceSeeds) {
    const existing = await prisma.device.findFirst({
      where: { companyId, serialNumber: d.serial },
      select: { id: true, serialNumber: true, status: true },
    });
    if (existing) {
      devices.push(existing);
      continue;
    }
    const created = await prisma.device.create({
      data: {
        companyId,
        name: d.name,
        model: d.model,
        serialNumber: d.serial,
        manufacturer: d.manufacturer,
        type: d.type,
        manufactureYear: d.manufactureYear,
        status: d.status,
        blockedFromUse: d.status === "IN_REPAIR",
      },
      select: { id: true, serialNumber: true, status: true },
    });
    devices.push(created);
  }
  return devices;
}

async function ensureCalibrations(devices: { id: string; serialNumber: string }[]) {
  const now = new Date();
  for (const dev of devices) {
    const existingCount = await prisma.calibration.count({ where: { deviceId: dev.id } });
    if (existingCount > 0) continue;

    const seed = deviceSeeds.find((d) => d.serial === dev.serialNumber);
    const offsets = seed?.calibrationOffsetsDays ?? [120];
    let seq = 1;
    for (const offset of offsets) {
      const expiry = addDays(now, offset);
      const issue = subDays(expiry, 365);
      const status = calibrationStatusFromExpiry(expiry, now);
      await prisma.calibration.create({
        data: {
          deviceId: dev.id,
          date: issue,
          expiryDate: expiry,
          certificateNumber: `ART-CAL-${dev.serialNumber.slice(-4)}-${seq}`,
          fileUrl: "https://doclabs.ru/fgis",
          status,
        },
      });
      seq += 1;
    }
  }
}

async function ensureLabRelations(
  labs: { id: string }[],
  devices: { id: string }[],
  engineers: { id: string }[],
) {
  const labDeviceRows = devices.map((d, i) => ({
    laboratoryId: labs[i % labs.length]!.id,
    deviceId: d.id,
  }));
  if (labDeviceRows.length > 0) {
    await prisma.laboratoryDevice.createMany({ data: labDeviceRows, skipDuplicates: true });
  }

  const labEngineerRows = engineers.map((e, i) => ({
    laboratoryId: labs[i % labs.length]!.id,
    engineerId: e.id,
  }));
  if (labEngineerRows.length > 0) {
    await prisma.laboratoryEngineer.createMany({ data: labEngineerRows, skipDuplicates: true });
  }
}

async function ensureCertificates(companyId: string, engineers: { id: string; fullName: string }[]) {
  const now = new Date();
  for (let i = 0; i < engineers.length; i += 1) {
    const eng = engineers[i]!;
    const certCount = 1 + (i % 3);
    for (let c = 0; c < certCount; c += 1) {
      const method = methods[(i + c) % methods.length]!;
      const certNumber = `ART-CERT-${String(i + 1).padStart(2, "0")}-${c + 1}`;
      const existing = await prisma.certificate.findFirst({
        where: { engineerId: eng.id, number: certNumber },
        select: { id: true },
      });
      if (existing) continue;

      const expiry = addDays(now, 20 + i * 25 - c * 80);
      const status = certificateStatusFromExpiry(expiry, now);
      await prisma.certificate.create({
        data: {
          engineerId: eng.id,
          type: method,
          number: certNumber,
          issueDate: subDays(expiry, 365),
          expiryDate: expiry,
          fileUrl: "https://doclabs.ru/certificate-placeholder.pdf",
          status,
        },
      });
    }
  }

  // Дополнительные мульти-удостоверения для нескольких инженеров.
  const multi = engineers.slice(0, 3);
  for (const [idx, eng] of multi.entries()) {
    const extraNum = `ART-MULTI-${idx + 1}`;
    const exists = await prisma.certificate.findFirst({
      where: { engineerId: eng.id, number: extraNum },
      select: { id: true },
    });
    if (!exists) {
      const expiry = addDays(now, 120 + idx * 40);
      await prisma.certificate.create({
        data: {
          engineerId: eng.id,
          type: "Комплексный контроль качества",
          number: extraNum,
          issueDate: subDays(expiry, 365),
          expiryDate: expiry,
          fileUrl: "https://doclabs.ru/certificate-placeholder.pdf",
          status: certificateStatusFromExpiry(expiry, now),
        },
      });
    }
  }

  const qualityUser = await prisma.user.findFirst({
    where: { companyId, email: { equals: TARGET_EMAIL, mode: "insensitive" } },
    select: { id: true },
  });
  if (qualityUser) {
    await prisma.auditLog.create({
      data: {
        companyId,
        userId: qualityUser.id,
        action: "SHOWCASE_CERTIFICATES_SYNC",
        entityType: "Certificate",
        entityId: companyId,
        changes: { seededAt: new Date().toISOString() },
      },
    });
  }
}

async function ensureAssignmentsAndOperations(
  companyId: string,
  engineers: { id: string; fullName: string }[],
  devices: { id: string; serialNumber: string }[],
) {
  const now = new Date();
  const operations = [
    { engineerIdx: 0, deviceIdx: 0, issuedDaysAgo: 3, returnedDaysAgo: null as number | null, comment: "На выезде: еженедельный контроль" },
    { engineerIdx: 1, deviceIdx: 3, issuedDaysAgo: 6, returnedDaysAgo: null, comment: "Закреплено под проект ЭТЛ-24" },
    { engineerIdx: 2, deviceIdx: 10, issuedDaysAgo: 2, returnedDaysAgo: null, comment: "Отбор проб и контроль среды" },
    { engineerIdx: 3, deviceIdx: 15, issuedDaysAgo: 9, returnedDaysAgo: 1, comment: "Возврат после завершения работ" },
    { engineerIdx: 4, deviceIdx: 6, issuedDaysAgo: 14, returnedDaysAgo: 4, comment: "Плановая диагностика стенда" },
    { engineerIdx: 5, deviceIdx: 18, issuedDaysAgo: 1, returnedDaysAgo: null, comment: "Полевые измерения на объекте" },
  ];

  for (const op of operations) {
    const engineer = engineers[op.engineerIdx];
    const device = devices[op.deviceIdx];
    if (!engineer || !device) continue;

    const issuedAt = subDays(now, op.issuedDaysAgo);
    const returnedAt = op.returnedDaysAgo == null ? null : subDays(now, op.returnedDaysAgo);

    const existing = await prisma.engineerDeviceAssignment.findFirst({
      where: {
        companyId,
        engineerId: engineer.id,
        deviceId: device.id,
        issuedAt,
      },
      select: { id: true },
    });
    if (!existing) {
      await prisma.engineerDeviceAssignment.create({
        data: {
          companyId,
          engineerId: engineer.id,
          deviceId: device.id,
          issuedAt,
          returnedAt,
          comment: op.comment,
        },
      });
    }
  }

  const reservations = [
    { deviceIdx: 2, engineerIdx: 2, fromDays: 1, toDays: 2, purpose: "Резерв под входной контроль партии датчиков" },
    { deviceIdx: 4, engineerIdx: 0, fromDays: 3, toDays: 4, purpose: "Бронирование для выездной поверки" },
    { deviceIdx: 12, engineerIdx: 7, fromDays: 0, toDays: 1, purpose: "Плановая проверка освещенности объекта" },
  ];

  for (const r of reservations) {
    const device = devices[r.deviceIdx];
    const engineer = engineers[r.engineerIdx];
    if (!device || !engineer) continue;

    const startAt = addDays(now, r.fromDays);
    const endAt = addDays(now, r.toDays);
    const exists = await prisma.instrumentReservation.findFirst({
      where: { companyId, deviceId: device.id, startAt, endAt, purpose: r.purpose },
      select: { id: true },
    });
    if (!exists) {
      await prisma.instrumentReservation.create({
        data: {
          companyId,
          deviceId: device.id,
          engineerId: engineer.id,
          startAt,
          endAt,
          purpose: r.purpose,
        },
      });
    }
  }

  const tickets = [
    { deviceIdx: 1, title: "Калибратор не проходит самотест", status: "IN_PROGRESS" as const, openedDaysAgo: 5, closedDaysAgo: null as number | null },
    { deviceIdx: 13, title: "Тестер заземления: ошибка датчика", status: "OPEN" as const, openedDaysAgo: 2, closedDaysAgo: null },
    { deviceIdx: 7, title: "Анализатор спектра списан", status: "RESOLVED" as const, openedDaysAgo: 120, closedDaysAgo: 90 },
  ];

  for (const t of tickets) {
    const device = devices[t.deviceIdx];
    if (!device) continue;
    const exists = await prisma.equipmentTicket.findFirst({
      where: { companyId, deviceId: device.id, title: t.title },
      select: { id: true },
    });
    if (!exists) {
      await prisma.equipmentTicket.create({
        data: {
          companyId,
          deviceId: device.id,
          title: t.title,
          description: "Демо-заявка для демонстрации процессного контура компании",
          status: t.status,
          openedAt: subDays(now, t.openedDaysAgo),
          closedAt: t.closedDaysAgo == null ? null : subDays(now, t.closedDaysAgo),
        },
      });
    }
  }

  const movementRows = [
    { deviceIdx: 0, action: "ISSUED" as const, targetType: "ENGINEER" as const, target: engineers[0]?.fullName ?? "Инженер", date: subDays(now, 3), comment: "Выдан в работу" },
    { deviceIdx: 3, action: "RENT_OUT" as const, targetType: "ORGANIZATION" as const, target: "ООО СеверЭнерго", date: subDays(now, 10), comment: "Передано в аренду по договору" },
    { deviceIdx: 1, action: "SEND_TO_REPAIR" as const, targetType: "OTHER" as const, target: "Сервисный центр Прибор-Сервис", date: subDays(now, 5), comment: "Отправка на ремонт" },
    { deviceIdx: 13, action: "SEND_TO_REPAIR" as const, targetType: "OTHER" as const, target: "Техцентр Эталон", date: subDays(now, 2), comment: "Ошибка датчика заземления" },
    { deviceIdx: 5, action: "PRESERVE" as const, targetType: "STORAGE" as const, target: "Склад резерва", date: subDays(now, 30), comment: "Консервация до следующего проекта" },
    { deviceIdx: 7, action: "WRITE_OFF" as const, targetType: "OTHER" as const, target: "Списание комиссии", date: subDays(now, 95), comment: "Моральный износ и отсутствие ЗИП" },
  ];

  for (const row of movementRows) {
    const device = devices[row.deviceIdx];
    if (!device) continue;
    const exists = await prisma.movementLog.findFirst({
      where: {
        companyId,
        deviceId: device.id,
        action: row.action,
        targetLabel: row.target,
        date: row.date,
      },
      select: { id: true },
    });
    if (!exists) {
      await prisma.movementLog.create({
        data: {
          companyId,
          deviceId: device.id,
          action: row.action,
          targetType: row.targetType,
          targetLabel: row.target,
          date: row.date,
          comment: row.comment,
        },
      });
    }
  }
}

async function ensureEnterpriseShowcase(
  companyId: string,
  labs: { id: string; name: string }[],
  engineers: { id: string; fullName: string }[],
  devices: { id: string; serialNumber: string }[],
) {
  const now = new Date();

  const suppliers = [
    { name: "ООО Эталон-Сервис", inn: "7704001001", serviceType: "Калибровка и поверка СИ", notes: "Основной подрядчик по эталонам" },
    { name: "АО ПриборРемонт", inn: "7704001002", serviceType: "Ремонт измерительного оборудования", notes: "Сервисные работы по заявкам" },
    { name: "ООО ТехАудит", inn: "7704001003", serviceType: "Внешние аудиты и консалтинг", notes: "Поддержка по ISO 17025" },
  ];
  for (const s of suppliers) {
    const exists = await prisma.supplier.findFirst({
      where: { companyId, name: s.name },
      select: { id: true },
    });
    if (!exists) {
      await prisma.supplier.create({
        data: { companyId, ...s },
      });
    }
  }

  for (const [idx, lab] of labs.entries()) {
    const methodsForLab = [
      { code: `M-${idx + 1}-01`, title: "Измерение сопротивления изоляции", version: "2.1", note: "Рабочая методика для щитов и кабельных линий" },
      { code: `M-${idx + 1}-02`, title: "Проверка цепи фаза-нуль", version: "1.8", note: "Периодическая верификация результатов" },
      { code: `M-${idx + 1}-03`, title: "Контроль параметров заземляющих устройств", version: "3.0", note: "Сезонная корректировка норм" },
    ];
    for (const m of methodsForLab) {
      const exists = await prisma.labMethod.findFirst({
        where: { companyId, laboratoryId: lab.id, code: m.code },
        select: { id: true },
      });
      if (!exists) {
        await prisma.labMethod.create({
          data: {
            companyId,
            laboratoryId: lab.id,
            code: m.code,
            title: m.title,
            version: m.version,
            note: m.note,
          },
        });
      }
    }
  }

  for (const [idx, lab] of labs.entries()) {
    const exists = await prisma.labEnvironmentalLog.findFirst({
      where: {
        companyId,
        laboratoryId: lab.id,
        note: `Демо-контроль среды #${idx + 1}`,
      },
      select: { id: true },
    });
    if (!exists) {
      await prisma.labEnvironmentalLog.create({
        data: {
          companyId,
          laboratoryId: lab.id,
          recordedAt: subDays(now, idx),
          temperature: `${20 + (idx % 3)} C`,
          humidity: `${45 + idx * 2}%`,
          note: `Демо-контроль среды #${idx + 1}`,
        },
      });
    }
  }

  for (let i = 0; i < engineers.length; i += 1) {
    const eng = engineers[i]!;
    const competencyLabel = methods[i % methods.length]!;
    const level = (["TRAINED", "AUTHORIZED", "EXPERT"] as const)[i % 3]!;
    const compExists = await prisma.engineerCompetency.findFirst({
      where: { companyId, engineerId: eng.id, skillLabel: competencyLabel },
      select: { id: true },
    });
    if (!compExists) {
      await prisma.engineerCompetency.create({
        data: {
          companyId,
          engineerId: eng.id,
          skillLabel: competencyLabel,
          level,
          validUntil: addDays(now, 120 + i * 20),
        },
      });
    }

    const trainingTitle = `Повышение квалификации ${2025 + (i % 2)}`;
    const trainExists = await prisma.trainingRecord.findFirst({
      where: { companyId, engineerId: eng.id, title: trainingTitle },
      select: { id: true },
    });
    if (!trainExists) {
      await prisma.trainingRecord.create({
        data: {
          companyId,
          engineerId: eng.id,
          title: trainingTitle,
          provider: "Учебный центр ПромСтандарт",
          completedAt: subDays(now, 60 + i * 7),
          expiresAt: addDays(now, 300 - i * 10),
          certificateUrl: "https://doclabs.ru/training-placeholder.pdf",
        },
      });
    }
  }

  const controlledDocs = [
    { title: "Руководство по качеству", docCode: "QMS-001", version: "3.2", status: "EFFECTIVE" as const, effectiveFrom: subDays(now, 180), reviewDue: addDays(now, 120) },
    { title: "Порядок управления оборудованием", docCode: "QMS-012", version: "2.4", status: "EFFECTIVE" as const, effectiveFrom: subDays(now, 90), reviewDue: addDays(now, 60) },
    { title: "Инструкция по корректирующим действиям", docCode: "QMS-025", version: "1.1", status: "DRAFT" as const, effectiveFrom: null, reviewDue: addDays(now, 20) },
    { title: "Методика внутреннего аудита", docCode: "QMS-041", version: "1.9", status: "OBSOLETE" as const, effectiveFrom: subDays(now, 700), reviewDue: subDays(now, 200) },
  ];
  for (const d of controlledDocs) {
    const exists = await prisma.controlledDocument.findFirst({
      where: { companyId, docCode: d.docCode },
      select: { id: true },
    });
    if (!exists) {
      await prisma.controlledDocument.create({
        data: {
          companyId,
          title: d.title,
          docCode: d.docCode,
          version: d.version,
          status: d.status,
          effectiveFrom: d.effectiveFrom,
          reviewDue: d.reviewDue,
          fileUrl: "https://doclabs.ru/document-placeholder.pdf",
        },
      });
    }
  }

  const capaCases = [
    { title: "Несоответствие в журнале поверок", description: "Не заполнено поле условия окружающей среды", status: "OPEN" as const, openedAt: subDays(now, 6), closedAt: null },
    { title: "Повторный дефект тестера заземления", description: "Требуется анализ причин и выбор поставщика ремонта", status: "INVESTIGATION" as const, openedAt: subDays(now, 14), closedAt: null },
    { title: "Корректировка графика поверок", description: "Оптимизация планирования для выездной лаборатории", status: "ACTION" as const, openedAt: subDays(now, 25), closedAt: null },
    { title: "Закрытие замечаний внешнего аудита", description: "Проверка результативности внедренных мер", status: "VERIFIED" as const, openedAt: subDays(now, 90), closedAt: null },
    { title: "Устранение просроченного удостоверения", description: "Переподготовка инженера завершена", status: "CLOSED" as const, openedAt: subDays(now, 180), closedAt: subDays(now, 120) },
  ];
  for (const c of capaCases) {
    const exists = await prisma.capaCase.findFirst({
      where: { companyId, title: c.title },
      select: { id: true },
    });
    if (!exists) {
      await prisma.capaCase.create({
        data: {
          companyId,
          title: c.title,
          description: c.description,
          status: c.status,
          openedAt: c.openedAt,
          closedAt: c.closedAt,
        },
      });
    }
  }

  const audits = [
    { title: "Внутренний аудит ЭЛ №1", labIdx: 0, auditDate: subDays(now, 10), status: "COMPLETED" as const, findings: "Выявлены 2 minor-замечания по ведению журналов." },
    { title: "Аудит выездной лаборатории", labIdx: 2, auditDate: addDays(now, 5), status: "PLANNED" as const, findings: "Планируется проверка готовности к сезонным работам." },
    { title: "Проверка соблюдения процедур НК", labIdx: 1, auditDate: subDays(now, 2), status: "IN_PROGRESS" as const, findings: "Идет сбор объективных свидетельств и интервью." },
    { title: "Контроль выполнения корректирующих действий", labIdx: 0, auditDate: addDays(now, 18), status: "FOLLOWUP" as const, findings: "Фокус на закрытии CAPA по документам." },
  ];
  for (const a of audits) {
    const lab = labs[a.labIdx];
    if (!lab) continue;
    const exists = await prisma.internalAudit.findFirst({
      where: { companyId, title: a.title },
      select: { id: true },
    });
    if (!exists) {
      await prisma.internalAudit.create({
        data: {
          companyId,
          laboratoryId: lab.id,
          title: a.title,
          auditDate: a.auditDate,
          status: a.status,
          findings: a.findings,
        },
      });
    }
  }

  const risks = [
    { title: "Риск просрочки поверок критичных СИ", severity: "HIGH" as const, status: "OPEN", mitigation: "Автоматические напоминания и резервные окна поверки", reviewAt: addDays(now, 15), labIdx: 0, deviceIdx: 0 },
    { title: "Дефицит инженеров на выездные работы", severity: "MEDIUM" as const, status: "OPEN", mitigation: "Кросс-обучение и резервный график дежурств", reviewAt: addDays(now, 30), labIdx: 2, deviceIdx: null },
    { title: "Повторные отказы оборудования после ремонта", severity: "CRITICAL" as const, status: "OPEN", mitigation: "Смена поставщика и входной контроль после ремонта", reviewAt: addDays(now, 7), labIdx: null, deviceIdx: 1 },
    { title: "Несвоевременное обновление QMS-документов", severity: "LOW" as const, status: "MITIGATED", mitigation: "Ежемесячный review документов ответственным по качеству", reviewAt: addDays(now, 45), labIdx: 1, deviceIdx: null },
  ];
  for (const r of risks) {
    const device = r.deviceIdx == null ? null : devices[r.deviceIdx];
    const lab = r.labIdx == null ? null : labs[r.labIdx];
    const exists = await prisma.riskEntry.findFirst({
      where: { companyId, title: r.title },
      select: { id: true },
    });
    if (!exists) {
      await prisma.riskEntry.create({
        data: {
          companyId,
          laboratoryId: lab?.id ?? null,
          deviceId: device?.id ?? null,
          title: r.title,
          severity: r.severity,
          status: r.status,
          mitigation: r.mitigation,
          reviewAt: r.reviewAt,
        },
      });
    }
  }

  const schedule = [
    { title: "Поверка мультиметра ART-SN-0001", dueDate: addDays(now, 12), kind: "DEVICE" as const, idx: 0, eventType: "CALIBRATION", isDone: false },
    { title: "Продление удостоверения Киселевой А.В.", dueDate: addDays(now, 18), kind: "ENGINEER" as const, idx: 1, eventType: "CERTIFICATE", isDone: false },
    { title: "Пересмотр Руководства по качеству", dueDate: addDays(now, 25), kind: "DOCUMENT" as const, idx: 0, eventType: "DOC_REVIEW", isDone: false },
    { title: "Follow-up внутреннего аудита", dueDate: addDays(now, 5), kind: "LABORATORY" as const, idx: 0, eventType: "AUDIT_FOLLOWUP", isDone: false },
    { title: "Закрытие CAPA по журналам", dueDate: subDays(now, 2), kind: "OTHER" as const, idx: 0, eventType: "CAPA", isDone: true },
  ];
  for (const s of schedule) {
    const entityId =
      s.kind === "DEVICE"
        ? devices[s.idx]?.id
        : s.kind === "ENGINEER"
          ? engineers[s.idx]?.id
          : s.kind === "LABORATORY"
            ? labs[s.idx]?.id
            : undefined;
    const exists = await prisma.scheduledEvent.findFirst({
      where: { companyId, title: s.title },
      select: { id: true },
    });
    if (!exists) {
      await prisma.scheduledEvent.create({
        data: {
          companyId,
          title: s.title,
          dueDate: s.dueDate,
          entityKind: s.kind,
          entityId,
          eventType: s.eventType,
          isDone: s.isDone,
        },
      });
    }
  }
}

async function main() {
  await ensureBaseTables();
  const companyId = await resolveCompanyForTargetUser();

  const labs = await ensureLaboratories(companyId);
  const engineers = await ensureEngineers(companyId);
  const devices = await ensureDevices(companyId);

  await ensureLabRelations(labs, devices, engineers);
  await ensureCalibrations(devices);
  await ensureCertificates(companyId, engineers);
  await ensureAssignmentsAndOperations(companyId, engineers, devices);
  await ensureEnterpriseShowcase(companyId, labs, engineers, devices);

  const [
    labCount,
    deviceCount,
    engineerCount,
    certCount,
    calCount,
    assignmentOpenCount,
    reservationCount,
    repairCount,
    capaCount,
    auditCount,
    riskCount,
    docCount,
    scheduleCount,
  ] =
    await Promise.all([
      prisma.laboratory.count({ where: { companyId } }),
      prisma.device.count({ where: { companyId } }),
      prisma.engineer.count({ where: { companyId } }),
      prisma.certificate.count({ where: { engineer: { companyId } } }),
      prisma.calibration.count({ where: { device: { companyId } } }),
      prisma.engineerDeviceAssignment.count({ where: { companyId, returnedAt: null } }),
      prisma.instrumentReservation.count({ where: { companyId, endAt: { gte: new Date() } } }),
      prisma.device.count({ where: { companyId, status: "IN_REPAIR" } }),
      prisma.capaCase.count({ where: { companyId } }),
      prisma.internalAudit.count({ where: { companyId } }),
      prisma.riskEntry.count({ where: { companyId } }),
      prisma.controlledDocument.count({ where: { companyId } }),
      prisma.scheduledEvent.count({ where: { companyId } }),
    ]);

  console.log("Showcase seed complete:");
  console.log(`- Email: ${TARGET_EMAIL}`);
  console.log(`- Company ID: ${companyId}`);
  console.log(`- Laboratories: ${labCount}`);
  console.log(`- Devices: ${deviceCount}`);
  console.log(`- Engineers: ${engineerCount}`);
  console.log(`- Calibrations: ${calCount}`);
  console.log(`- Certificates: ${certCount}`);
  console.log(`- Devices on hand (open assignments): ${assignmentOpenCount}`);
  console.log(`- Active reservations: ${reservationCount}`);
  console.log(`- In repair: ${repairCount}`);
  console.log(`- CAPA cases: ${capaCount}`);
  console.log(`- Internal audits: ${auditCount}`);
  console.log(`- Risk entries: ${riskCount}`);
  console.log(`- Controlled documents: ${docCount}`);
  console.log(`- Scheduled events: ${scheduleCount}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
