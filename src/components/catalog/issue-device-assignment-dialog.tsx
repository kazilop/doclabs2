"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { issueDeviceAssignment } from "@/lib/server/device-assignment-actions";
import { toast } from "@/hooks/use-toast";

type EngineerOpt = { id: string; fullName: string };
type DeviceOpt = { id: string; name: string; serialNumber: string };

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** С карточки СИ: выбрать специалиста */
  fixedDeviceId?: string;
  /** С карточки специалиста: выбрать СИ */
  fixedEngineerId?: string;
  engineers: EngineerOpt[];
  devices: DeviceOpt[];
};

export function IssueDeviceAssignmentDialog({
  open,
  onOpenChange,
  fixedDeviceId,
  fixedEngineerId,
  engineers,
  devices,
}: Props) {
  const router = useRouter();
  const [engineerId, setEngineerId] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  function handleOpenChange(v: boolean) {
    if (v) {
      setEngineerId("");
      setDeviceId("");
      setComment("");
    }
    onOpenChange(v);
  }

  async function onSubmit() {
    const dId = fixedDeviceId ?? deviceId;
    const eId = fixedEngineerId ?? engineerId;
    if (!dId || !eId) {
      toast({ title: "Заполните поля", variant: "destructive" });
      return;
    }
    setBusy(true);
    const res = await issueDeviceAssignment({
      deviceId: dId,
      engineerId: eId,
      comment: comment.trim() || undefined,
    });
    setBusy(false);
    if (res.ok) {
      toast({ title: "Выдача оформлена" });
      handleOpenChange(false);
      router.refresh();
    } else {
      toast({ title: "Ошибка", description: res.error, variant: "destructive" });
    }
  }

  const title =
    fixedDeviceId && !fixedEngineerId
      ? "Выдать СИ специалисту"
      : fixedEngineerId && !fixedDeviceId
        ? "Закрепить СИ за специалистом"
        : "Выдача средства измерения";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {fixedEngineerId && !fixedDeviceId && (
            <div className="space-y-2">
              <Label>Средство измерения</Label>
              <Select value={deviceId} onValueChange={setDeviceId}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите СИ" />
                </SelectTrigger>
                <SelectContent>
                  {devices.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name} ({d.serialNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {devices.length === 0 && (
                <p className="text-xs text-slate-500">Нет свободных СИ (все на руках)</p>
              )}
            </div>
          )}
          {fixedDeviceId && !fixedEngineerId && (
            <div className="space-y-2">
              <Label>Специалист</Label>
              <Select value={engineerId} onValueChange={setEngineerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите специалиста" />
                </SelectTrigger>
                <SelectContent>
                  {engineers.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="assign-comment">Комментарий (необязательно)</Label>
            <Textarea
              id="assign-comment"
              rows={2}
              value={comment}
              onChange={(ev) => setComment(ev.target.value)}
              placeholder="Напр. выезд на объект"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
            Отмена
          </Button>
          <Button
            type="button"
            disabled={
              busy ||
              (!!fixedDeviceId && !fixedEngineerId && !engineerId) ||
              (!!fixedEngineerId && !fixedDeviceId && !deviceId) ||
              (!fixedDeviceId && !fixedEngineerId)
            }
            onClick={onSubmit}
          >
            {busy ? "Сохранение…" : "Выдать"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
