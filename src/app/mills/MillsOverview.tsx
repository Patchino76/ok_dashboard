"use client";

import React from "react";
import { useQueries } from "@tanstack/react-query";
import { Factory, Mountain, Zap, Sigma, AlertTriangle, RefreshCw } from "lucide-react";
import apiClient from "@/lib/api/api-client";
import { fetchTagValue } from "@/hooks/useTagValue";
import { millsTags } from "@/lib/tags/mills-tags";
import { RUNNING_POWER_KW } from "./useMillKpis";
import { MillInfoProps } from "@/lib/hooks/useMills";

const powerId = (mill: string) => millsTags.Power.find((t: any) => t.name === mill)?.id;

export function MillsOverview({ mills }: { mills: string[] }) {
  const info = useQueries({
    queries: mills.map((mill) => ({
      queryKey: ["ore-by-mill-totals", mill],
      queryFn: async () => (await apiClient.get<MillInfoProps>(`/mills/ore-by-mill`, { params: { mill } })).data,
      refetchInterval: 20000,
      networkMode: "always" as const,
    })),
  });
  const power = useQueries({
    queries: mills.map((mill) => ({
      queryKey: ["tag-value", powerId(mill)],
      queryFn: () => fetchTagValue(powerId(mill)!),
      enabled: !!powerId(mill),
      refetchInterval: 20000,
    })),
  });

  const running = power.filter((q) => Number((q.data as any)?.value ?? 0) > RUNNING_POWER_KW).length;
  const totalPower = power.reduce((a, q) => a + Number((q.data as any)?.value ?? 0), 0);
  const ore = info.reduce((a, q) => a + (q.data?.ore || 0), 0);
  const tons = info.reduce((a, q) => a + (q.data?.total || 0), 0);
  const failed = info.filter((q) => q.isError).length;
  const updated = Math.max(0, ...info.map((q) => q.dataUpdatedAt));

  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);
  const ago = updated ? Math.max(0, Math.round((now - updated) / 1000)) : null;

  const items = [
    { icon: Factory, label: "В работа", value: `${running}/${mills.length}`, c: "text-emerald-600" },
    { icon: Mountain, label: "Разход руда", value: `${Math.round(ore)} t/h`, c: "text-orange-500" },
    { icon: Sigma, label: "Днес", value: `${Math.round(tons)} t`, c: "text-blue-500" },
    { icon: Zap, label: "Мощност", value: `${Math.round(totalPower)} kW`, c: "text-amber-500" },
  ];

  return (
    <div className="mb-4 space-y-2">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, label, value, c }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 shadow-sm">
            <Icon className={`h-5 w-5 shrink-0 ${c}`} />
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground">{label}</div>
              <div className="truncate font-mono text-lg font-bold leading-tight">{value}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <RefreshCw className="h-3 w-3" />
          {ago === null ? "Зареждане…" : `Обновено преди ${ago} сек.`} · авто. на 20 сек.
        </span>
        {failed > 0 && (
          <span className="inline-flex items-center gap-1 text-amber-600">
            <AlertTriangle className="h-3 w-3" /> {failed} мелници без данни
          </span>
        )}
      </div>
    </div>
  );
}
