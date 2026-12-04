"use client";

import React from "react";
import { useMills } from "@/lib/hooks/useMills";
import { useMillKpis } from "./useMillKpis";

const f = (v: number | null, d = 0) => (v === null ? "—" : v.toFixed(d));

function Row({ mill, bg, onClick }: { mill: string; bg: string; onClick: () => void }) {
  const { data } = useMills(mill);
  const k = useMillKpis(mill);
  const status = !k.hasData ? "none" : k.running ? "run" : "stop";
  const dot = { run: "bg-emerald-500", stop: "bg-red-500", none: "bg-slate-400" }[status];
  return (
    <tr onClick={onClick} className="cursor-pointer border-b hover:bg-muted/50">
      <td className="sticky left-0 bg-card px-3 py-2 font-medium whitespace-nowrap">
        <span className={`mr-2 inline-block h-2 w-2 rounded-full ${dot}`} />
        {bg}
      </td>
      <td className="px-3 py-2 text-right font-mono">{data ? Math.round(data.ore) : "—"}</td>
      <td className="px-3 py-2 text-right font-mono">{f(k.power)}</td>
      <td className="px-3 py-2 text-right font-mono">{f(k.psi80, 1)}</td>
      <td className="px-3 py-2 text-right font-mono">{f(k.zumpfLevel)}</td>
      <td className="px-3 py-2 text-right font-mono">{f(k.waterMill, 1)}</td>
      <td className="px-3 py-2 text-right font-mono">{data ? Math.round(data.shift1 || 0) : "—"}</td>
      <td className="px-3 py-2 text-right font-mono">{data ? Math.round(data.shift2 || 0) : "—"}</td>
      <td className="px-3 py-2 text-right font-mono">{data ? Math.round(data.shift3 || 0) : "—"}</td>
      <td className="px-3 py-2 text-right font-mono font-semibold">{data ? Math.round(data.total || 0) : "—"}</td>
    </tr>
  );
}

export function MillsTable({
  mills,
  getBg,
  onSelect,
}: {
  mills: string[];
  getBg: (m: string) => string;
  onSelect: (m: string) => void;
}) {
  const heads = ["Мелница", "Лента t/h", "kW", "-80 мк %", "Зумпф mm", "Вода m³/h", "См.1 t", "См.2 t", "См.3 t", "Тотал t"];
  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-muted/60 text-xs text-muted-foreground">
          <tr>
            {heads.map((h, i) => (
              <th key={h} className={`px-3 py-2 whitespace-nowrap ${i ? "text-right" : "sticky left-0 bg-muted text-left"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {mills.map((m) => (
            <Row key={m} mill={m} bg={getBg(m)} onClick={() => onSelect(m)} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
