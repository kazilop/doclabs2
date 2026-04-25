import { readFile } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { auth } from "@/lib/auth";

function decodeSegment(seg: string): string {
  try {
    return decodeURIComponent(seg);
  } catch {
    return seg;
  }
}

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ path: string[] }> },
) {
  const params = await ctx.params;
  const rawParts = params.path ?? [];
  if (rawParts.length < 2) {
    return NextResponse.json({ error: "Некорректный путь файла" }, { status: 400 });
  }

  const decodedParts = rawParts.map(decodeSegment);
  const [companyId, ...fileParts] = decodedParts;
  const fileName = fileParts.join("/");

  // Защита от обхода директорий.
  if (
    !companyId ||
    !fileName ||
    companyId.includes("..") ||
    fileName.includes("..") ||
    path.isAbsolute(fileName)
  ) {
    return NextResponse.json({ error: "Некорректный путь файла" }, { status: 400 });
  }

  const uploadsRoot = path.join(process.cwd(), "public", "uploads", "fgis-import");
  const absPath = path.normalize(path.join(uploadsRoot, companyId, fileName));
  const safeRoot = path.normalize(uploadsRoot + path.sep);
  if (!absPath.startsWith(safeRoot)) {
    return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
  }

  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }
  const isSuperAdmin = session.user.role === "SUPER_ADMIN" && !session.user.companyId;
  if (!isSuperAdmin && session.user.companyId !== companyId) {
    return NextResponse.json({ error: "Нет доступа к файлу" }, { status: 403 });
  }

  try {
    const body = await readFile(absPath);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${path.basename(fileName)}"`,
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ error: "Файл не найден" }, { status: 404 });
  }
}
