"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Loader2, X, Upload } from "lucide-react";
import { toast } from "@/hooks/use-toast";

type Props = {
  entityType: "engineer" | "device";
  entityId: string;
  currentPhotoUrl?: string | null;
  initials?: string;
  gradientClass?: string;
  size?: number;
};

export function PhotoUpload({
  entityType,
  entityId,
  currentPhotoUrl,
  initials = "?",
  gradientClass = "from-blue-500 to-blue-700",
  size = 64,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const router = useRouter();

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    /* Local preview */
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("entityType", entityType);
      fd.append("entityId", entityId);

      const res = await fetch("/api/upload/photo", { method: "POST", body: fd });
      const json = await res.json();

      if (!res.ok) {
        toast({ title: "Ошибка загрузки", description: json.error, variant: "destructive" });
        setPreview(null);
        return;
      }

      toast({ title: "Фото обновлено" });
      router.refresh();
    } catch {
      toast({ title: "Ошибка загрузки", description: "Проверьте настройки S3", variant: "destructive" });
      setPreview(null);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const displayUrl = preview ?? currentPhotoUrl;

  return (
    <div
      className="relative group cursor-pointer"
      style={{ width: size, height: size }}
      onClick={() => !uploading && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      aria-label="Загрузить фото"
    >
      {/* Photo or initials */}
      <div
        className={`w-full h-full rounded-2xl bg-gradient-to-br ${gradientClass} flex items-center justify-center text-white font-bold overflow-hidden shadow-md`}
        style={{ fontSize: size * 0.3 }}
      >
        {displayUrl ? (
          <Image
            src={displayUrl}
            alt="Фото"
            fill
            className="object-cover rounded-2xl"
            sizes={`${size}px`}
          />
        ) : (
          initials
        )}
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        {uploading ? (
          <Loader2 className="w-5 h-5 text-white animate-spin" />
        ) : (
          <Camera className="w-5 h-5 text-white" />
        )}
      </div>

      {/* Upload hint */}
      <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center shadow-sm">
        <Upload className="w-2.5 h-2.5 text-white" />
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
