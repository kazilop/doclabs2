"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, Download, X, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";

type Props = {
  entityId: string;
  entityName: string;
  entityType: "device" | "laboratory" | "engineer";
};

function buildUrl(entityType: Props["entityType"], entityId: string): string {
  const base = typeof window !== "undefined" ? window.location.origin : "";
  const path =
    entityType === "device"
      ? `/devices/${entityId}`
      : entityType === "laboratory"
        ? `/laboratories/${entityId}`
        : `/engineers/${entityId}`;
  return `${base}${path}`;
}

export function QrCodeModal({ entityId, entityName, entityType }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const url = buildUrl(entityType, entityId);

  function handleCopy() {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleDownload() {
    const svg = document.getElementById("qr-svg-export");
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: "image/svg+xml" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `qr-${entityType}-${entityId}.svg`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  const labelMap: Record<Props["entityType"], string> = {
    device: "Средство измерения",
    laboratory: "Лаборатория",
    engineer: "Специалист",
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5 h-8 text-xs"
        onClick={() => setOpen(true)}
      >
        <QrCode className="w-3.5 h-3.5" />
        QR
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xs p-0 overflow-hidden rounded-2xl">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div>
              <p className="text-xs text-slate-500 font-medium">{labelMap[entityType]}</p>
              <p className="text-sm font-semibold text-slate-900 truncate max-w-[180px]">{entityName}</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* QR code */}
          <div className="flex flex-col items-center px-5 py-6 gap-4">
            <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100">
              <QRCodeSVG
                id="qr-svg-export"
                value={url}
                size={180}
                level="M"
                includeMargin={false}
                bgColor="#FFFFFF"
                fgColor="#0F172A"
              />
            </div>
            <p className="text-xs text-slate-400 text-center break-all">{url}</p>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-px bg-slate-100 border-t border-slate-100">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center justify-center gap-2 py-3 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Скопировано" : "Копировать"}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center justify-center gap-2 py-3 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Скачать SVG
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
