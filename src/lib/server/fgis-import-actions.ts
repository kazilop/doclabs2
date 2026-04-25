"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { canManageCatalog, resolveCompanyForCreate } from "@/lib/server/guard";
import { assertFgisRateLimit } from "@/lib/server/fgis-rate-limit";
import {
  resolveDraftFromUserInput,
  type FgisImportDraft,
  type FgisSearchCandidate,
} from "@/lib/fgis-arshin/client";
import { calibrationStatusFromExpiry } from "@/lib/calibration-status";
import { saveFgisPngToPublicUploads } from "@/lib/fgis-local-screenshot-storage";
import { isS3Configured, uploadPublicPng } from "@/lib/s3/public-upload";
import { screenshotFgisResultPage } from "@/lib/fgis-screenshot";

export type FgisPreviewResult =
  | { ok: true; needChoice: false; draft: FgisImportDraft }
  | { ok: true; needChoice: true; candidates: FgisSearchCandidate[]; totalCount: number }
  | { ok: false; error: string };

const previewSchema = z.object({
  input: z.string().min(3, "Введите ссылку или номер свидетельства"),
  selectedVriId: z.string().optional().nullable(),
});

export async function previewFgisImport(raw: unknown): Promise<FgisPreviewResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const parsed = previewSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте ввод" };
    }

    assertFgisRateLimit(session.user.id);

    const res = await resolveDraftFromUserInput(parsed.data.input, parsed.data.selectedVriId);
    if (res.kind === "choice") {
      return {
        ok: true,
        needChoice: true,
        candidates: res.candidates,
        totalCount: res.totalCount,
      };
    }
    return { ok: true, needChoice: false, draft: res.draft };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка запроса к ФГИС";
    return { ok: false, error: msg };
  }
}

const commitSchema = z.object({
  companyId: z.string().optional(),
  vriId: z.string().min(1),
  fgisPublicUrl: z.string().min(1),
  name: z.string().min(1),
  serialNumber: z.string().min(1),
  model: z.string().optional(),
  manufacturer: z.string().optional(),
  type: z.string().optional(),
  manufactureYear: z.number().int().min(1900).max(2100).nullable().optional(),
  calibrationDate: z.string().min(1),
  calibrationExpiry: z.string().min(1),
  certificateNumber: z.string().min(1),
  /** По умолчанию false — скриншот ФГИС не делаем. */
  saveFgisScreenshot: z.boolean().optional(),
});

function parseLocalDate(s: string): Date {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new Error("Некорректная дата");
  return d;
}

export type CommitFgisImportResult =
  | {
      ok: true;
      deviceId: string;
      savedAs: "screenshot_s3" | "screenshot_disk" | "fgis_public_link";
      screenshotRequested: boolean;
    }
  | { ok: false; error: string };

export async function commitFgisImport(raw: unknown): Promise<CommitFgisImportResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const parsed = commitSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля" };
    }

    assertFgisRateLimit(session.user.id);

    const d = parsed.data;
    let companyId: string;
    try {
      companyId = await resolveCompanyForCreate(session.user, d.companyId);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Компания не выбрана";
      return { ok: false, error: msg };
    }

    const company = await prisma.company.findUnique({ where: { id: companyId } });
    if (!company) return { ok: false, error: "Компания не найдена" };

    const devCount = await prisma.device.count({ where: { companyId } });
    if (devCount >= company.maxDevices) {
      return {
        ok: false,
        error: `Достигнут лимит средств измерения для компании (${company.maxDevices}).`,
      };
    }

    const date = parseLocalDate(d.calibrationDate);
    const expiryDate = parseLocalDate(d.calibrationExpiry);
    const status = calibrationStatusFromExpiry(expiryDate);

    const serial = d.serialNumber.trim();
    const duplicate = await prisma.device.findFirst({
      where: { companyId, serialNumber: serial },
    });
    if (duplicate) {
      return { ok: false, error: "В компании уже есть СИ с таким серийным номером" };
    }

    const fgisLink = d.fgisPublicUrl.trim();
    let fileUrl = fgisLink;
    let savedAs: "screenshot_s3" | "screenshot_disk" | "fgis_public_link" = "fgis_public_link";
    const screenshotRequested = d.saveFgisScreenshot === true;

    let png: Buffer | null = null;
    if (screenshotRequested) {
      try {
        png = await screenshotFgisResultPage(fgisLink);
      } catch (e) {
        console.warn("[fgis-import] скриншот страницы ФГИС:", e instanceof Error ? e.message : e);
      }

      if (png) {
        if (isS3Configured()) {
          try {
            const key = `companies/${companyId}/fgis-import/${d.vriId}-${Date.now()}.png`;
            fileUrl = await uploadPublicPng(key, png);
            savedAs = "screenshot_s3";
          } catch (e) {
            console.warn("[fgis-import] загрузка в S3:", e instanceof Error ? e.message : e);
          }
        }
        if (savedAs === "fgis_public_link") {
          try {
            fileUrl = await saveFgisPngToPublicUploads(companyId, d.vriId, png);
            savedAs = "screenshot_disk";
          } catch (e) {
            console.warn("[fgis-import] локальный файл скриншота:", e instanceof Error ? e.message : e);
          }
        }
      }
    }

    let newDeviceId = "";
    await prisma.$transaction(async (tx) => {
      const device = await tx.device.create({
        data: {
          companyId,
          name: d.name.trim(),
          serialNumber: serial,
          model: d.model?.trim() || null,
          manufacturer: d.manufacturer?.trim() || null,
          type: d.type?.trim() || null,
          manufactureYear: d.manufactureYear ?? null,
          status: "ACTIVE",
        },
      });
      newDeviceId = device.id;
      await tx.calibration.create({
        data: {
          deviceId: device.id,
          date,
          expiryDate,
          certificateNumber: d.certificateNumber.trim(),
          fileUrl,
          status,
        },
      });
    });

    revalidatePath("/devices");
    revalidatePath(`/devices/${newDeviceId}`);
    revalidatePath("/dashboard");
    revalidatePath("/reports");
    revalidatePath("/activity");
    return { ok: true, deviceId: newDeviceId, savedAs, screenshotRequested };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка сохранения";
    return { ok: false, error: msg };
  }
}
