import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

function requireEnv(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Не задана переменная окружения ${name}`);
  return v;
}

export function isS3Configured(): boolean {
  return !!(
    process.env.S3_BUCKET?.trim() &&
    process.env.S3_ACCESS_KEY_ID?.trim() &&
    process.env.S3_SECRET_ACCESS_KEY?.trim() &&
    process.env.S3_REGION?.trim() &&
    process.env.S3_PUBLIC_URL_BASE?.trim()
  );
}

export function createS3Client(): S3Client {
  const region = requireEnv("S3_REGION");
  const endpoint = process.env.S3_ENDPOINT?.trim();
  return new S3Client({
    region,
    endpoint: endpoint || undefined,
    credentials: {
      accessKeyId: requireEnv("S3_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("S3_SECRET_ACCESS_KEY"),
    },
    forcePathStyle: !!endpoint,
  });
}

/**
 * Загружает PNG и возвращает публичный HTTPS URL файла.
 */
export async function uploadPublicPng(key: string, body: Buffer): Promise<string> {
  const bucket = requireEnv("S3_BUCKET");
  const base = requireEnv("S3_PUBLIC_URL_BASE").replace(/\/$/, "");
  const client = createS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: "image/png",
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  const encodedKey = key
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
  return `${base}/${encodedKey}`;
}
