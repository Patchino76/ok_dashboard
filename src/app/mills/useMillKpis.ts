"use client";
import { useMemo } from "react";
import { useTagValue } from "@/hooks/useTagValue";
import { millsTags } from "@/lib/tags/mills-tags";

type TagKey = keyof typeof millsTags;

export const RUNNING_POWER_KW = 1500;

const tagDef = (key: TagKey, mill: string) =>
  (millsTags[key] as { id: number; name: string; alarmLow?: number; alarmHigh?: number }[] | undefined)?.find(
    (t) => t.name === mill
  );
const tagId = (key: TagKey, mill: string): number | undefined => tagDef(key, mill)?.id;

const num = (d: any): number | null =>
  d && d.value !== null && d.value !== undefined && !isNaN(Number(d.value))
    ? Number(d.value)
    : null;

const REFRESH = 20000;

export interface MillKpis {
  power: number | null;
  psi80: number | null;
  zumpfLevel: number | null;
  waterMill: number | null;
  pumpRPM: number | null;
  hasData: boolean;
  running: boolean;
  alarms: string[];
}

export function useMillKpis(mill: string): MillKpis {
  const opt = { refetchInterval: REFRESH };
  const ids = useMemo(
    () => ({
      power: tagId("Power", mill),
      psi80: tagId("PSI80", mill),
      zumpf: tagId("ZumpfLevel", mill),
      water: tagId("WaterMill", mill),
      pump: tagId("PumpRPM", mill),
    }),
    [mill]
  );
  const power = num(useTagValue(ids.power, opt).data);
  const psi80 = num(useTagValue(ids.psi80, opt).data);
  const zumpfLevel = num(useTagValue(ids.zumpf, opt).data);
  const waterMill = num(useTagValue(ids.water, opt).data);
  const pumpRPM = num(useTagValue(ids.pump, opt).data);

  const hasData = power !== null;
  const running = hasData && power! > RUNNING_POWER_KW;
  const alarms: string[] = [];
  const check = (v: number | null, key: TagKey, label: string) => {
    const d = tagDef(key, mill);
    if (v === null || !d) return;
    if (d.alarmLow !== undefined && v < d.alarmLow) alarms.push(`${label}: ниско`);
    if (d.alarmHigh !== undefined && v > d.alarmHigh) alarms.push(`${label}: високо`);
  };
  if (running) {
    check(zumpfLevel, "ZumpfLevel", "Ниво зумпф");
    check(pumpRPM, "PumpRPM", "Обороти помпа");
  }
  return { power, psi80, zumpfLevel, waterMill, pumpRPM, hasData, running, alarms };
}
