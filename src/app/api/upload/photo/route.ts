import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isS3Configured, createS3Client } from "@/lib/s3/public-upload";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024; // 5 МБ

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isS3Configured()) {
    return NextResponse.json({ error: "Хранилище S3 не настроено. Добавьте переменные S3_* в .env" }, { status: 503 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const entityType = formData.get("entityType") as string | null;
  const entityId = formData.get("entityId") as string | null;

  if (!file || !entityType || !entityId) {
    return NextResponse.json({ error: "Не переданы обязательные поля: file, entityType, entityId" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Файл слишком большой (макс. 5 МБ)" }, { status: 400 });
  }

  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    return NextResponse.json({ error: "Формат не поддерживается. Используйте JPEG, PNG или WebP" }, { status: 400 });
  }

  /* Resize & convert to JPEG */
  const buf = Buffer.from(await file.arrayBuffer());
  const processed = await sharp(buf)
    .resize(800, 800, { fit: "cover", position: "center" })
    .jpeg({ quality: 85 })
    .toBuffer();

  const key = `photos/${entityType}/${entityId}-${Date.now()}.jpg`;
  const bucket = process.env.S3_BUCKET!.trim();
  const base = process.env.S3_PUBLIC_URL_BASE!.trim().replace(/\/$/, "");

  const client = createS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: processed,
      ContentType: "image/jpeg",
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  const encodedKey = key.split("/").map(encodeURIComponent).join("/");
  const photoUrl = `${base}/${encodedKey}`;

  /* Save to DB */
  if (entityType === "engineer") {
    const eng = await prisma.engineer.findUnique({ where: { id: entityId }, select: { companyId: true } });
    if (!eng || (session.user.companyId && eng.companyId !== session.user.companyId)) {
      return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
    }
    await prisma.engineer.update({ where: { id: entityId }, data: { photoUrl } });
  } else if (entityType === "device") {
    const dev = await prisma.device.findUnique({ where: { id: entityId }, select: { companyId: true } });
    if (!dev || (session.user.companyId && dev.companyId !== session.user.companyId)) {
      return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
    }
    await prisma.device.update({ where: { id: entityId }, data: { photoUrl } });
  } else {
    return NextResponse.json({ error: "Неизвестный тип сущности" }, { status: 400 });
  }

  return NextResponse.json({ photoUrl });
}
