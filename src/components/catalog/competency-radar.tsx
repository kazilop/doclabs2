"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

type CompetencyItem = {
  subject: string;
  level: number;
  fullMark: number;
};

type Props = {
  competencies: CompetencyItem[];
};

const levelLabels: Record<number, string> = {
  1: "Обучен",
  2: "Авторизован",
  3: "Эксперт",
};

function CustomTooltip({ active, payload }: { active?: boolean; payload?: { payload: CompetencyItem }[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-slate-900 mb-1">{d.subject}</p>
      <p className="text-slate-600">Уровень: <span className="font-bold text-blue-600">{levelLabels[d.level] ?? d.level}</span></p>
    </div>
  );
}

export function CompetencyRadar({ competencies }: Props) {
  if (competencies.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-slate-400 text-sm">
        Компетенции не заданы
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <RadarChart data={competencies} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fontSize: 10, fill: "#64748b" }}
        />
        <Radar
          name="Компетенция"
          dataKey="level"
          stroke="#3b82f6"
          fill="#3b82f6"
          fillOpacity={0.25}
          strokeWidth={2}
        />
        <Tooltip content={<CustomTooltip />} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
