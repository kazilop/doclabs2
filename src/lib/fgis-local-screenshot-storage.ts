import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";

/**
 * Сохраняет PNG в public/uploads/fgis-import/<companyId>/.
 * Возвращает путь от корня сайта (например /uploads/...), чтобы ссылка работала на любом домене.
 */
export async function saveFgisPngToPublicUploads(
  companyId: string,
  vriId: string,
  png: Buffer,
): Promise<string> {
  const safeVri = vriId.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const token = randomBytes(6).toString("hex");
  const fileName = `${safeVri}-${Date.now()}-${token}.png`;
  const relDir = path.join("public", "uploads", "fgis-import", companyId);
  const absDir = path.join(process.cwd(), relDir);
  await mkdir(absDir, { recursive: true });
  await writeFile(path.join(absDir, fileName), png);

  return `/api/files/fgis/${encodeURIComponent(companyId)}/${encodeURIComponent(fileName)}`;
}
