import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { calibrationStatusLabel, deviceStatusLabel, labTypeLabel } from "@/lib/labels";
import type { LaboratoryPassportData } from "@/lib/server/laboratory-passport-data";

const styles = StyleSheet.create({
  page: { padding: 34, fontSize: 9, fontFamily: "Helvetica" },
  title: { fontSize: 16, marginBottom: 4, fontFamily: "Helvetica-Bold" },
  subtitle: { fontSize: 10, color: "#444", marginBottom: 16 },
  section: { marginTop: 12, marginBottom: 6, fontSize: 11, fontFamily: "Helvetica-Bold" },
  row: { flexDirection: "row", paddingVertical: 3, borderBottomWidth: 0.5, borderBottomColor: "#ddd" },
  cell1: { width: "32%" },
  cell2: { width: "68%" },
  th: { flexDirection: "row", backgroundColor: "#f0f0f0", paddingVertical: 4, paddingHorizontal: 4, fontFamily: "Helvetica-Bold" },
  td: { flexDirection: "row", paddingVertical: 3, paddingHorizontal: 4 },
  colDev: { width: "27%" },
  colDevExtra: { width: "20%" },
  colSn: { width: "18%" },
  colSt: { width: "15%" },
  colCal: { width: "20%" },
  colEngName: { width: "28%" },
  colEngPos: { width: "22%" },
  colEngContacts: { width: "25%" },
  colEngCerts: { width: "25%" },
  footer: { position: "absolute", bottom: 28, left: 36, right: 36, fontSize: 8, color: "#888", textAlign: "center" },
});

function dateLabel(value: string | null) {
  return value ? format(new Date(value), "d.MM.yyyy", { locale: ru }) : "—";
}

function textOrDash(value: string | null | undefined) {
  return value?.trim() ? value : "—";
}

function FieldRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.cell1}>{label}</Text>
      <Text style={styles.cell2}>{value}</Text>
    </View>
  );
}

export function LaboratoryPassportDocument(data: LaboratoryPassportData) {
  const typeLabel = labTypeLabel[data.laboratory.type];
  const gen = format(data.generatedAt, "d MMMM yyyy HH:mm", { locale: ru });
  const companyTitle = data.company.legalName || data.company.name;
  const sections = [
    "Сведения о лаборатории",
    "Реквизиты организации",
    data.laboratory.passportProfile === "ETL" ? "Регистрационные сведения ЭТЛ" : "Руководитель и ответственные",
    "Персонал",
    "Средства измерения",
  ];

  return (
    <Document title={`Паспорт — ${data.laboratory.name}`} author="DocLabs">
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Паспорт лаборатории</Text>
        <Text style={styles.subtitle}>
          {companyTitle} · профиль {data.profileLabel} · сформировано {gen}
        </Text>

        <Text style={styles.section}>Общие сведения</Text>
        <FieldRow label="Наименование" value={data.laboratory.name} />
        <FieldRow
          label="Тип и профиль"
          value={`${typeLabel}${data.laboratory.customTypeName ? ` (${data.laboratory.customTypeName})` : ""} · ${data.profileLabel}`}
        />
        <FieldRow label="Код / номер" value={textOrDash(data.laboratory.labCode)} />
        <FieldRow label="Подразделение" value={textOrDash(data.laboratory.departmentName)} />
        <FieldRow label="Адрес / место" value={textOrDash(data.laboratory.location)} />
        <FieldRow label="Основание создания" value={textOrDash(data.laboratory.createdBasis)} />
        <FieldRow label="Дата утверждения" value={dateLabel(data.laboratory.approvedAt)} />
        <FieldRow label="Версия паспорта" value={textOrDash(data.laboratory.passportVersion)} />

        <Text style={styles.section}>Реквизиты организации</Text>
        <FieldRow label="Организация" value={companyTitle} />
        <FieldRow label="ИНН / КПП" value={[data.company.inn, data.company.kpp].filter(Boolean).join(" / ") || "—"} />
        <FieldRow label="ОГРН" value={textOrDash(data.company.ogrn)} />
        <FieldRow label="Юридический адрес" value={textOrDash(data.company.legalAddress)} />
        <FieldRow label="Почтовый адрес" value={textOrDash(data.company.postalAddress)} />
        <FieldRow
          label="Контакты"
          value={[data.company.email, data.company.phone, data.company.website].filter(Boolean).join(" · ") || "—"}
        />

        <Text style={styles.section}>Руководитель и ответственные</Text>
        <FieldRow
          label="Руководитель лаборатории"
          value={[data.laboratory.headPosition, data.laboratory.headName].filter(Boolean).join(" · ") || "—"}
        />
        <FieldRow
          label="Ответственное лицо"
          value={[data.laboratory.responsiblePosition, data.laboratory.responsibleName].filter(Boolean).join(" · ") || "—"}
        />
        <FieldRow
          label="Подписант организации"
          value={[data.company.signatoryPosition, data.company.signatoryName].filter(Boolean).join(" · ") || "—"}
        />

        {data.laboratory.passportProfile === "ETL" && (
          <>
            <Text style={styles.section}>Регистрационные сведения ЭТЛ</Text>
            <FieldRow label="Регистрационный номер" value={textOrDash(data.laboratory.registrationNumber)} />
            <FieldRow label="Кем выдана регистрация" value={textOrDash(data.laboratory.registrationIssuedBy)} />
            <FieldRow label="Дата выдачи" value={dateLabel(data.laboratory.registrationIssuedAt)} />
            <FieldRow label="Срок действия" value={dateLabel(data.laboratory.registrationValidUntil)} />
          </>
        )}

        <Text style={styles.section}>Область работ и методики</Text>
        <FieldRow label="Область работ" value={textOrDash(data.laboratory.scopeDescription)} />
        <FieldRow label="Методики и документы" value={textOrDash(data.laboratory.methodsAndStandards)} />
        <FieldRow label="Помещения" value={textOrDash(data.laboratory.roomsSummary)} />
        <FieldRow label="Условия среды" value={textOrDash(data.laboratory.environmentConditions)} />
        <FieldRow label="Документы качества" value={textOrDash(data.laboratory.qualityDocuments)} />
        <FieldRow label="Примечания" value={textOrDash(data.laboratory.notes)} />

        <Text style={styles.section}>Закреплённые средства измерения</Text>
        <View style={styles.th}>
          <Text style={styles.colDev}>Наименование</Text>
          <Text style={styles.colDevExtra}>Модель / тип</Text>
          <Text style={styles.colSn}>Серийный №</Text>
          <Text style={styles.colSt}>Статус</Text>
          <Text style={styles.colCal}>Поверка</Text>
        </View>
        {data.devices.length === 0 ? (
          <Text style={{ marginTop: 6, color: "#666" }}>Нет закреплённых средств измерения</Text>
        ) : (
          data.devices.map((device) => (
            <View key={device.id} style={styles.td}>
              <Text style={styles.colDev}>{device.name}</Text>
              <Text style={styles.colDevExtra}>
                {[device.model, device.type].filter(Boolean).join(" · ") || textOrDash(device.manufacturer)}
              </Text>
              <Text style={styles.colSn}>{device.serialNumber}</Text>
              <Text style={styles.colSt}>{deviceStatusLabel[device.status]}</Text>
              <Text style={styles.colCal}>
                {device.calibrationExpiry
                  ? `${dateLabel(device.calibrationExpiry)}${
                      device.calibrationStatus ? ` (${calibrationStatusLabel[device.calibrationStatus]})` : ""
                    }`
                  : "—"}
              </Text>
            </View>
          ))
        )}

        <Text style={styles.section}>Закреплённые специалисты</Text>
        <View style={styles.th}>
          <Text style={styles.colEngName}>ФИО</Text>
          <Text style={styles.colEngPos}>Должность</Text>
          <Text style={styles.colEngContacts}>Контакты</Text>
          <Text style={styles.colEngCerts}>Удостоверения</Text>
        </View>
        {data.engineers.length === 0 ? (
          <Text style={{ marginTop: 6, color: "#666" }}>Нет закреплённых специалистов</Text>
        ) : (
          data.engineers.map((engineer) => (
            <View key={engineer.id} style={styles.td}>
              <Text style={styles.colEngName}>{engineer.fullName}</Text>
              <Text style={styles.colEngPos}>{textOrDash(engineer.position)}</Text>
              <Text style={styles.colEngContacts}>
                {[engineer.email, engineer.phone].filter(Boolean).join(" · ") || "—"}
              </Text>
              <Text style={styles.colEngCerts}>{engineer.certificateSummary || "Нет данных"}</Text>
            </View>
          ))
        )}

        <Text style={styles.section}>Контроль заполненности</Text>
        <FieldRow label="Готовность паспорта" value={`${data.completionPercent}%`} />
        <FieldRow label="Разделы профиля" value={sections.join(", ")} />
        <FieldRow
          label="Недостающие поля"
          value={data.missingFields.length > 0 ? data.missingFields.map((field) => field.label).join(", ") : "Нет"}
        />

        <Text style={styles.footer} fixed>
          DocLabs · документ сформирован автоматически из актуальных данных системы.
        </Text>
      </Page>
    </Document>
  );
}
