"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { previewFgisImport, commitFgisImport } from "@/lib/server/fgis-import-actions";
import type { FgisImportDraft, FgisSearchCandidate } from "@/lib/fgis-arshin/client";

type CompanyOpt = { id: string; name: string };

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  companies: CompanyOpt[];
  userHasCompany: boolean;
};

type Phase = "enter" | "choose" | "review";

export function FgisImportDialog({ open, onOpenChange, companies, userHasCompany }: Props) {
  const router = useRouter();
  const showCompanySelect = !userHasCompany && companies.length > 0;

  const [phase, setPhase] = useState<Phase>("enter");
  const [rawInput, setRawInput] = useState("");
  const [candidates, setCandidates] = useState<FgisSearchCandidate[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [pickVriId, setPickVriId] = useState("");
  const [companyId, setCompanyId] = useState("");

  const [vriId, setVriId] = useState("");
  const [fgisPublicUrl, setFgisPublicUrl] = useState("");
  const [name, setName] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [model, setModel] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [type, setType] = useState("");
  const [manufactureYear, setManufactureYear] = useState("");
  const [calibrationDate, setCalibrationDate] = useState("");
  const [calibrationExpiry, setCalibrationExpiry] = useState("");
  const [certificateNumber, setCertificateNumber] = useState("");
  /** По умолчанию выкл. — скриншот ФГИС не сохраняем. */
  const [saveFgisScreenshot, setSaveFgisScreenshot] = useState(false);

  const [loadBusy, setLoadBusy] = useState(false);
  const [commitBusy, setCommitBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPhase("enter");
    setRawInput("");
    setCandidates([]);
    setTotalCount(0);
    setPickVriId("");
    setCompanyId("");
    setVriId("");
    setFgisPublicUrl("");
    setName("");
    setSerialNumber("");
    setModel("");
    setManufacturer("");
    setType("");
    setManufactureYear("");
    setCalibrationDate("");
    setCalibrationExpiry("");
    setCertificateNumber("");
    setSaveFgisScreenshot(false);
    setLoadBusy(false);
    setCommitBusy(false);
  }, [open]);

  function applyDraft(d: FgisImportDraft) {
    setVriId(d.vriId);
    setFgisPublicUrl(d.fgisPublicUrl);
    setName(d.name);
    setSerialNumber(d.serialNumber);
    setModel(d.model);
    setManufacturer(d.manufacturer);
    setType(d.type);
    setManufactureYear(d.manufactureYear != null ? String(d.manufactureYear) : "");
    setCalibrationDate(d.calibrationDate);
    setCalibrationExpiry(d.calibrationExpiry);
    setCertificateNumber(d.certificateNumber);
    setPhase("review");
  }

  async function onLoad(selectedVriId?: string | null) {
    setLoadBusy(true);
    try {
      const res = await previewFgisImport({
        input: rawInput.trim(),
        selectedVriId: selectedVriId ?? undefined,
      });
      if (!res.ok) {
        toast({ title: "ФГИС", description: res.error, variant: "destructive" });
        return;
      }
      if (res.needChoice) {
        setCandidates(res.candidates);
        setTotalCount(res.totalCount);
        setPickVriId(res.candidates[0]?.vriId ?? "");
        setPhase("choose");
        return;
      }
      applyDraft(res.draft);
    } finally {
      setLoadBusy(false);
    }
  }

  async function onCommit() {
    if (showCompanySelect && !companyId.trim()) {
      toast({ title: "Выберите компанию", variant: "destructive" });
      return;
    }
    let yearNum: number | null = null;
    const y = manufactureYear.trim();
    if (y) {
      const n = Number(y);
      if (!Number.isInteger(n) || n < 1900 || n > 2100) {
        toast({ title: "Год выпуска", description: "Укажите целое число 1900–2100 или оставьте пустым", variant: "destructive" });
        return;
      }
      yearNum = n;
    }

    setCommitBusy(true);
    try {
      const res = await commitFgisImport({
        companyId: showCompanySelect ? companyId : undefined,
        vriId,
        fgisPublicUrl,
        name,
        serialNumber,
        model: model || undefined,
        manufacturer: manufacturer || undefined,
        type: type || undefined,
        manufactureYear: yearNum,
        calibrationDate,
        calibrationExpiry,
        certificateNumber,
        saveFgisScreenshot,
      });
      if (!res.ok) {
        toast({ title: "Ошибка", description: res.error, variant: "destructive" });
        return;
      }
      let description: string;
      if (res.savedAs === "screenshot_s3") {
        description = "Данные и скриншот ФГИС сохранены в объектном хранилище. В карточке поверки есть ссылка на файл.";
      } else if (res.savedAs === "screenshot_disk") {
        description =
          "Скриншот сохранён на сервере (PNG). В истории поверок нажмите «Скачать PNG» или откройте ссылку на файл.";
      } else if (!res.screenshotRequested) {
        description = "СИ добавлено. Скриншот не сохранялся (опция отключена) — в поверке указана ссылка на страницу ФГИС.";
      } else {
        description =
          "СИ добавлено, но скриншот не удалось сохранить (Chromium/ФГИС/права на запись). В поверке оставлена ссылка на страницу ФГИС. Проверьте логи сервера и npx playwright install chromium.";
      }
      toast({ title: "СИ добавлено", description });
      onOpenChange(false);
      router.push(`/devices/${res.deviceId}`);
      router.refresh();
    } finally {
      setCommitBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Импорт из ФГИС «Аршин»</DialogTitle>
        </DialogHeader>

        {phase === "enter" && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Вставьте ссылку на карточку результата поверки с сайта{" "}
              <Link
                href="https://fgis.gost.ru/fundmetrology/cm/results"
                className="text-blue-600 hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                fgis.gost.ru
              </Link>{" "}
              или полный номер свидетельства о поверке (как в реестре).
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="fgis-in">Ссылка или номер свидетельства</Label>
              <Input
                id="fgis-in"
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="https://fgis.gost.ru/... или С-…/дд-мм-гггг/…"
              />
            </div>
          </div>
        )}

        {phase === "choose" && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Найдено записей: {totalCount}. Выберите нужную строку результата поверки.
            </p>
            <div className="space-y-1.5">
              <Label>Вариант</Label>
              <Select value={pickVriId} onValueChange={setPickVriId}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите запись" />
                </SelectTrigger>
                <SelectContent>
                  {candidates.map((c) => (
                    <SelectItem key={c.vriId} value={c.vriId}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {phase === "review" && (
          <div className="space-y-3">
            {fgisPublicUrl && (
              <p className="text-xs text-slate-500 break-all">
                Карточка ФГИС:{" "}
                <Link href={fgisPublicUrl} className="text-blue-600 hover:underline" target="_blank" rel="noreferrer">
                  открыть
                </Link>
              </p>
            )}
            {showCompanySelect && (
              <div className="space-y-1.5">
                <Label>Компания</Label>
                <Select value={companyId} onValueChange={setCompanyId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите компанию" />
                  </SelectTrigger>
                  <SelectContent>
                    {companies.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="fgis-name">Наименование</Label>
              <Input id="fgis-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="fgis-type">Тип СИ</Label>
                <Input id="fgis-type" value={type} onChange={(e) => setType(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fgis-year">Год выпуска</Label>
                <Input
                  id="fgis-year"
                  value={manufactureYear}
                  onChange={(e) => setManufactureYear(e.target.value)}
                  placeholder="необязательно"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fgis-serial">Заводской (серийный) номер</Label>
              <Input id="fgis-serial" value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fgis-model">Модификация / модель</Label>
              <Input id="fgis-model" value={model} onChange={(e) => setModel(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fgis-mfr">Производитель</Label>
              <Input id="fgis-mfr" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="fgis-cal-d">Дата поверки</Label>
                <Input
                  id="fgis-cal-d"
                  type="date"
                  value={calibrationDate}
                  onChange={(e) => setCalibrationDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fgis-cal-e">Поверка действительна до</Label>
                <Input
                  id="fgis-cal-e"
                  type="date"
                  value={calibrationExpiry}
                  onChange={(e) => setCalibrationExpiry(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fgis-cert">Номер свидетельства о поверке</Label>
              <Input id="fgis-cert" value={certificateNumber} onChange={(e) => setCertificateNumber(e.target.value)} />
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2.5">
              <input
                type="checkbox"
                id="fgis-save-screenshot"
                checked={saveFgisScreenshot}
                onChange={(e) => setSaveFgisScreenshot(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <Label htmlFor="fgis-save-screenshot" className="text-sm font-normal leading-snug cursor-pointer text-slate-700">
                Сохранить скриншот карточки ФГИС (PNG на сервер или в S3)
              </Label>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          {phase === "enter" && (
            <>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Отмена
              </Button>
              <Button type="button" disabled={loadBusy || rawInput.trim().length < 3} onClick={() => onLoad()}>
                {loadBusy ? "Запрос…" : "Загрузить из ФГИС"}
              </Button>
            </>
          )}
          {phase === "choose" && (
            <>
              <Button type="button" variant="outline" onClick={() => setPhase("enter")}>
                Назад
              </Button>
              <Button type="button" disabled={loadBusy || !pickVriId} onClick={() => onLoad(pickVriId)}>
                {loadBusy ? "Запрос…" : "Показать данные"}
              </Button>
            </>
          )}
          {phase === "review" && (
            <>
              <Button type="button" variant="outline" onClick={() => setPhase("enter")}>
                Назад
              </Button>
              <Button type="button" disabled={commitBusy} onClick={onCommit}>
                {commitBusy ? "Сохранение…" : "Создать СИ и поверку"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
