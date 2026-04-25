import { z } from "zod";

const FGIS_EAPI_VRI = "https://fgis.gost.ru/fundmetrology/eapi/vri";

const listItemSchema = z.object({
  vri_id: z.string(),
  mit_title: z.string().optional(),
  mit_notation: z.string().optional(),
  mi_modification: z.string().optional(),
  mi_number: z.string().optional(),
  verification_date: z.string().optional(),
  valid_date: z.string().optional(),
  result_docnum: z.string().optional(),
});

const listResponseSchema = z.object({
  result: z.object({
    count: z.number(),
    items: z.array(listItemSchema),
  }),
});

const singleMISchema = z
  .object({
    mitypeNumber: z.string().optional(),
    mitypeType: z.string().optional(),
    mitypeTitle: z.string().optional(),
    manufactureNum: z.string().optional(),
    modification: z.string().optional(),
    manufactureYear: z.number().optional(),
  })
  .passthrough();

const detailResponseSchema = z.object({
  result: z.object({
    miInfo: z
      .object({
        singleMI: singleMISchema.optional(),
      })
      .passthrough()
      .optional(),
    vriInfo: z
      .object({
        vrfDate: z.string().optional(),
        validDate: z.string().optional(),
        organization: z.string().optional(),
        applicable: z
          .object({
            certNum: z.string().optional(),
          })
          .passthrough()
          .optional(),
      })
      .passthrough()
      .optional(),
  }),
});

const errorBodySchema = z.object({
  status: z.string().optional(),
  message: z.string().optional(),
});

export type FgisImportDraft = {
  vriId: string;
  fgisPublicUrl: string;
  name: string;
  serialNumber: string;
  model: string;
  manufacturer: string;
  type: string;
  manufactureYear: number | null;
  calibrationDate: string;
  calibrationExpiry: string;
  certificateNumber: string;
};

export type FgisSearchCandidate = {
  vriId: string;
  label: string;
};

/** Убирает BOM и невидимые символы из ответов ФГИС. */
export function normalizeFgisText(s: string): string {
  return s.replace(/[\uFEFF\u200B-\u200D\u2060\uFFFC]/g, "").trim();
}

export function fgisResultPublicUrl(vriId: string): string {
  return `https://fgis.gost.ru/fundmetrology/cm/results/${encodeURIComponent(vriId)}`;
}

/** dd.mm.yyyy → yyyy-mm-dd */
export function ruDateToIsoDate(ru: string): string {
  const t = normalizeFgisText(ru);
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t);
  if (!m) throw new Error(`Некорректная дата ФГИС: ${ru}`);
  const d = m[1].padStart(2, "0");
  const mo = m[2].padStart(2, "0");
  const y = m[3];
  return `${y}-${mo}-${d}`;
}

export function extractVriIdFromInput(input: string): string | null {
  const t = input.trim();
  if (/^\d+-\d+$/.test(t)) return t;
  try {
    const u = new URL(t);
    const p = u.pathname;
    const afterResults = /\/results\/(\d+-\d+)/.exec(p);
    if (afterResults) return afterResults[1];
    const all = p.match(/\d+-\d+/g);
    if (all?.length) return all[all.length - 1] ?? null;
  } catch {
    /* не URL */
  }
  return null;
}

async function fgisFetchJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "DocLabsCatalog/1.0",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(28_000),
  });
  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text) as unknown;
  } catch {
    throw new Error("ФГИС вернул ответ, который не удалось разобрать как JSON");
  }
  const errProbe = data as { status?: string; message?: string; result?: unknown };
  if (errProbe.result === undefined && typeof errProbe.message === "string" && errProbe.status) {
    throw new Error(errProbe.message);
  }
  const asErr = errorBodySchema.safeParse(data);
  if (asErr.success && asErr.data.message && !("result" in (data as object))) {
    throw new Error(asErr.data.message);
  }
  if (!res.ok) {
    const msg = asErr.success ? asErr.data.message : undefined;
    throw new Error(msg ?? `Ошибка HTTP ${res.status} при обращении к ФГИС`);
  }
  return data;
}

export async function fgisSearchVri(search: string): Promise<z.infer<typeof listResponseSchema>> {
  const q = normalizeFgisText(search);
  if (!q) throw new Error("Пустой запрос");
  const url = `${FGIS_EAPI_VRI}?search=${encodeURIComponent(q)}`;
  const raw = await fgisFetchJson(url);
  const parsed = listResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error("Неожиданный формат ответа ФГИС при поиске");
  }
  return parsed.data;
}

export async function fgisGetVriDetail(vriId: string): Promise<z.infer<typeof detailResponseSchema>> {
  const id = normalizeFgisText(vriId);
  if (!/^\d+-\d+$/.test(id)) throw new Error("Некорректный идентификатор записи поверки");
  const url = `${FGIS_EAPI_VRI}/${encodeURIComponent(id)}`;
  const raw = await fgisFetchJson(url);
  const parsed = detailResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error("Неожиданный формат ответа ФГИС при загрузке карточки");
  }
  return parsed.data;
}

export function mapDetailToDraft(vriId: string, detail: z.infer<typeof detailResponseSchema>): FgisImportDraft {
  const mi = detail.result.miInfo?.singleMI;
  const vi = detail.result.vriInfo;
  if (!mi || !vi?.vrfDate || !vi?.validDate) {
    throw new Error("В ответе ФГИС не хватает данных о средстве измерения или поверке");
  }
  const cert =
    normalizeFgisText(vi.applicable?.certNum ?? "") ||
    (() => {
      throw new Error("В ответе ФГИС нет номера свидетельства о поверке");
    })();

  const serial = normalizeFgisText(mi.manufactureNum ?? "");
  if (!serial) throw new Error("В ответе ФГИС нет заводского (серийного) номера СИ");

  const type = normalizeFgisText(mi.mitypeType ?? "");
  const title = normalizeFgisText(mi.mitypeTitle ?? "");
  const mod = normalizeFgisText(mi.modification ?? "");
  const name = title || [type, mod].filter(Boolean).join(" ") || "Средство измерения";

  const year =
    typeof mi.manufactureYear === "number" && Number.isFinite(mi.manufactureYear)
      ? mi.manufactureYear
      : null;

  return {
    vriId: normalizeFgisText(vriId),
    fgisPublicUrl: fgisResultPublicUrl(vriId),
    name,
    serialNumber: serial,
    model: mod,
    manufacturer: "",
    type: type || mod || "",
    manufactureYear: year,
    calibrationDate: ruDateToIsoDate(vi.vrfDate),
    calibrationExpiry: ruDateToIsoDate(vi.validDate),
    certificateNumber: cert,
  };
}

export async function resolveDraftFromUserInput(
  input: string,
  selectedVriId?: string | null,
): Promise<
  | { kind: "draft"; draft: FgisImportDraft }
  | { kind: "choice"; candidates: FgisSearchCandidate[]; totalCount: number }
> {
  const sel = selectedVriId?.trim();
  if (sel && /^\d+-\d+$/.test(sel)) {
    const detail = await fgisGetVriDetail(sel);
    return { kind: "draft", draft: mapDetailToDraft(sel, detail) };
  }

  const fromUrl = extractVriIdFromInput(input);
  if (fromUrl) {
    const detail = await fgisGetVriDetail(fromUrl);
    return { kind: "draft", draft: mapDetailToDraft(fromUrl, detail) };
  }

  const search = normalizeFgisText(input);
  const list = await fgisSearchVri(search);
  const { count, items } = list.result;
  if (count === 0 || items.length === 0) {
    throw new Error("По запросу ничего не найдено в ФГИС. Проверьте номер свидетельства или вставьте ссылку на карточку.");
  }
  if (count > 1) {
    if (count > 10) {
      throw new Error(
        `Найдено совпадений: ${count}. Вставьте полную ссылку на карточку в ФГИС или уточните номер свидетельства о поверке.`,
      );
    }
    if (count > items.length) {
      throw new Error(
        `Найдено ${count} записей, но список обрезан ответом ФГИС. Уточните номер свидетельства или вставьте прямую ссылку.`,
      );
    }
    const candidates: FgisSearchCandidate[] = items.map((it) => ({
      vriId: it.vri_id,
      label: [
        it.result_docnum ?? it.vri_id,
        it.mit_notation ?? it.mit_title,
        it.mi_number ? `№ ${normalizeFgisText(it.mi_number)}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    }));
    return { kind: "choice", candidates, totalCount: count };
  }

  const only = items[0];
  if (!only) throw new Error("Пустой список результатов ФГИС");
  const detail = await fgisGetVriDetail(only.vri_id);
  return { kind: "draft", draft: mapDetailToDraft(only.vri_id, detail) };
}
