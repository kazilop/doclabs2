import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { calibrationStatusLabel, deviceStatusLabel, labTypeLabel } from "@/lib/labels";
import type { LaboratoryPassportData } from "@/lib/server/laboratory-passport-data";

function dateLabel(value: string | null) {
  return value ? format(new Date(value), "d.MM.yyyy", { locale: ru }) : "—";
}

function textOrDash(value: string | null | undefined) {
  return value?.trim() ? value : "—";
}

function p(
  text: string,
  options?: {
    bold?: boolean;
    heading?: (typeof HeadingLevel)[keyof typeof HeadingLevel];
    spacingAfter?: number;
  }
) {
  return new Paragraph({
    heading: options?.heading,
    spacing: { after: options?.spacingAfter ?? 120 },
    children: [new TextRun({ text, bold: options?.bold })],
  });
}

function keyValueTable(rows: Array<[string, string]>) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(
      ([key, value]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 30, type: WidthType.PERCENTAGE },
              children: [new Paragraph({ children: [new TextRun({ text: key, bold: true })] })],
            }),
            new TableCell({
              width: { size: 70, type: WidthType.PERCENTAGE },
              children: [new Paragraph(value)],
            }),
          ],
        })
    ),
  });
}

function gridTable(headers: string[], rows: string[][]) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: headers.map(
          (header) =>
            new TableCell({
              shading: { fill: "F3F4F6" },
              children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
            })
        ),
      }),
      ...rows.map(
        (row) =>
          new TableRow({
            children: row.map(
              (value) =>
                new TableCell({
                  children: [new Paragraph(value || "—")],
                })
            ),
          })
      ),
    ],
  });
}

export async function buildLaboratoryPassportDocx(data: LaboratoryPassportData) {
  const companyTitle = data.company.legalName || data.company.name;
  const generatedAt = format(data.generatedAt, "d MMMM yyyy HH:mm", { locale: ru });

  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [new TextRun({ text: "ПАСПОРТ ЛАБОРАТОРИИ", bold: true, size: 30 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [new TextRun(`${companyTitle} · профиль ${data.profileLabel}`)],
    }),
    p("Общие сведения", { heading: HeadingLevel.HEADING_1 }),
    keyValueTable([
      ["Наименование", data.laboratory.name],
      [
        "Тип и профиль",
        `${labTypeLabel[data.laboratory.type]}${
          data.laboratory.customTypeName ? ` (${data.laboratory.customTypeName})` : ""
        } · ${data.profileLabel}`,
      ],
      ["Код / номер", textOrDash(data.laboratory.labCode)],
      ["Подразделение", textOrDash(data.laboratory.departmentName)],
      ["Адрес / место", textOrDash(data.laboratory.location)],
      ["Основание создания", textOrDash(data.laboratory.createdBasis)],
      ["Дата утверждения", dateLabel(data.laboratory.approvedAt)],
      ["Версия паспорта", textOrDash(data.laboratory.passportVersion)],
    ]),
    p("Реквизиты организации", { heading: HeadingLevel.HEADING_1 }),
    keyValueTable([
      ["Организация", companyTitle],
      ["ИНН / КПП", [data.company.inn, data.company.kpp].filter(Boolean).join(" / ") || "—"],
      ["ОГРН", textOrDash(data.company.ogrn)],
      ["Юридический адрес", textOrDash(data.company.legalAddress)],
      ["Почтовый адрес", textOrDash(data.company.postalAddress)],
      ["Контакты", [data.company.email, data.company.phone, data.company.website].filter(Boolean).join(" · ") || "—"],
      ["Руководитель компании", [data.company.headPosition, data.company.headName].filter(Boolean).join(" · ") || "—"],
      ["Подписант", [data.company.signatoryPosition, data.company.signatoryName].filter(Boolean).join(" · ") || "—"],
    ]),
    p("Руководитель и ответственные", { heading: HeadingLevel.HEADING_1 }),
    keyValueTable([
      ["Руководитель лаборатории", [data.laboratory.headPosition, data.laboratory.headName].filter(Boolean).join(" · ") || "—"],
      [
        "Ответственное лицо",
        [data.laboratory.responsiblePosition, data.laboratory.responsibleName].filter(Boolean).join(" · ") || "—",
      ],
    ]),
  ];

  if (data.laboratory.passportProfile === "ETL") {
    children.push(
      p("Регистрационные сведения ЭТЛ", { heading: HeadingLevel.HEADING_1 }),
      keyValueTable([
        ["Регистрационный номер", textOrDash(data.laboratory.registrationNumber)],
        ["Кем выдана регистрация", textOrDash(data.laboratory.registrationIssuedBy)],
        ["Дата выдачи", dateLabel(data.laboratory.registrationIssuedAt)],
        ["Срок действия", dateLabel(data.laboratory.registrationValidUntil)],
      ])
    );
  }

  children.push(
    p("Область работ и методики", { heading: HeadingLevel.HEADING_1 }),
    keyValueTable([
      ["Область работ", textOrDash(data.laboratory.scopeDescription)],
      ["Методики и документы", textOrDash(data.laboratory.methodsAndStandards)],
      ["Помещения", textOrDash(data.laboratory.roomsSummary)],
      ["Условия среды", textOrDash(data.laboratory.environmentConditions)],
      ["Документы качества", textOrDash(data.laboratory.qualityDocuments)],
      ["Оснащение", textOrDash(data.laboratory.equipmentNotes)],
      ["Примечания", textOrDash(data.laboratory.notes)],
    ]),
    p("Закреплённые средства измерения", { heading: HeadingLevel.HEADING_1 }),
    gridTable(
      ["Наименование", "Модель / тип", "Серийный №", "Статус", "Поверка"],
      data.devices.length > 0
        ? data.devices.map((device) => [
            device.name,
            [device.model, device.type].filter(Boolean).join(" · ") || textOrDash(device.manufacturer),
            device.serialNumber,
            deviceStatusLabel[device.status],
            device.calibrationExpiry
              ? `${dateLabel(device.calibrationExpiry)}${
                  device.calibrationStatus ? ` (${calibrationStatusLabel[device.calibrationStatus]})` : ""
                }`
              : "—",
          ])
        : [["Нет закреплённых средств измерения", "", "", "", ""]]
    ),
    p("Закреплённые специалисты", { heading: HeadingLevel.HEADING_1 }),
    gridTable(
      ["ФИО", "Должность", "Контакты", "Удостоверения"],
      data.engineers.length > 0
        ? data.engineers.map((engineer) => [
            engineer.fullName,
            textOrDash(engineer.position),
            [engineer.email, engineer.phone].filter(Boolean).join(" · ") || "—",
            engineer.certificateSummary || "Нет данных",
          ])
        : [["Нет закреплённых специалистов", "", "", ""]]
    ),
    p("Контроль заполненности", { heading: HeadingLevel.HEADING_1 }),
    keyValueTable([
      ["Готовность паспорта", `${data.completionPercent}%`],
      [
        "Недостающие поля",
        data.missingFields.length > 0 ? data.missingFields.map((field) => field.label).join(", ") : "Нет",
      ],
      ["Предупреждения", data.warnings.length > 0 ? data.warnings.join(" ") : "Нет"],
      ["Сформировано", generatedAt],
    ]),
    new Paragraph({
      spacing: { before: 240 },
      border: { top: { style: BorderStyle.SINGLE, size: 1, color: "D1D5DB" } },
      children: [new TextRun("DocLabs · документ сформирован автоматически из актуальных данных системы.")],
    })
  );

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}
