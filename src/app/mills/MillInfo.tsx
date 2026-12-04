"use client";
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { TrendingUp, Gauge, Zap, Droplets, Activity, Layers, ChevronRight, AlertTriangle } from "lucide-react";
import AnimatedGif from "@/app/components/AnimatedGif";
import { useMillKpis } from "./useMillKpis";

import { MillInfoProps, TrendDataPoint } from "@/lib/hooks/useMills";
import { SemiCircleGaugeProps } from "./SemiCircleOreGauge";
import { SemiCircleOreGauge } from "./SemiCircleOreGauge";
import { TrendChartOre } from "./TrendChartOre";

// Function to process data points and remove extreme outliers
const processDataPoints = (values: number[]): number[] => {
  if (values.length <= 2) return values;

  // Calculate statistics
  const sum = values.reduce((acc, val) => acc + val, 0);
  const mean = sum / values.length;

  // Calculate standard deviation
  const squareDiffs = values.map((value) => {
    const diff = value - mean;
    return diff * diff;
  });
  const avgSquareDiff =
    squareDiffs.reduce((acc, val) => acc + val, 0) / squareDiffs.length;
  const stdDev = Math.sqrt(avgSquareDiff);

  // Define threshold for outliers (3 standard deviations)
  const threshold = 3 * stdDev;

  // Replace outliers with the mean value to maintain type compatibility
  return values.map((value) => {
    if (Math.abs(value - mean) > threshold) {
      return mean;
    }
    return value;
  });
};

const MillInfo = ({
  mill,
  millProps,
  oreTrend,
  onClick,
  trendUnit = "t/h",
}: {
  mill: string;
  millProps: MillInfoProps;
  oreTrend: TrendDataPoint[];
  onClick?: () => void;
  trendUnit?: string;
}) => {
  const kpis = useMillKpis(mill);
  const [gaugeData, setGaugeData] = useState<SemiCircleGaugeProps>({
    PV: 0,
    SP: 0,
    unit: trendUnit,
    min: 0,
    max: 100,
    low: 0,
    high: 100,
  });

  useEffect(() => {
    // Update the gauge data based on the ore trend data
    if (oreTrend.length > 0) {
      const lastData = oreTrend[oreTrend.length - 1];
      const minValue = Math.min(...oreTrend.map((point) => point.value));
      const maxValue = Math.max(...oreTrend.map((point) => point.value));
      const range = maxValue - minValue;
      const padding = range * 0.3; // 30% padding

      setGaugeData({
        PV: lastData.value,
        SP: (maxValue + minValue) / 2,
        unit: trendUnit,
        min: Math.max(0, minValue - padding),
        max: maxValue + padding,
        low: minValue,
        high: maxValue,
      });
    }
  }, [oreTrend, trendUnit]);

  const [showGraph, setShowGraph] = useState(true);

  const running = kpis.hasData ? kpis.running : !!millProps.state;
  const status = !kpis.hasData && !millProps.state ? "none" : running ? "run" : "stop";
  const avg = oreTrend.length
    ? oreTrend.reduce((a, p) => a + p.value, 0) / oreTrend.length
    : 0;
  const delta = avg > 0 ? ((millProps.ore - avg) / avg) * 100 : 0;

  const shifts = [
    { label: "См. 1", v: millProps.shift1 || 0 },
    { label: "См. 2", v: millProps.shift2 || 0 },
    { label: "См. 3", v: millProps.shift3 || 0 },
  ];
  const maxShift = Math.max(1300, ...shifts.map((s) => s.v));

  const kpiItems = [
    { icon: Zap, label: "Мощност", v: kpis.power, d: 0, u: "kW", c: "text-amber-500" },
    { icon: Activity, label: "-80 мк", v: kpis.psi80, d: 1, u: "%", c: "text-lime-600" },
    { icon: Layers, label: "Зумпф", v: kpis.zumpfLevel, d: 0, u: "mm", c: "text-orange-500" },
    { icon: Droplets, label: "Вода", v: kpis.waterMill, d: 1, u: "m³/h", c: "text-sky-500" },
  ];

  const pill = {
    run: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600",
    stop: "border-red-500/40 bg-red-500/10 text-red-600",
    none: "border-slate-400/40 bg-slate-500/10 text-slate-500",
  }[status];
  const dot = { run: "bg-emerald-500 animate-pulse", stop: "bg-red-500", none: "bg-slate-400" }[status];
  const bar = { run: "bg-emerald-500", stop: "bg-red-500", none: "bg-slate-300" }[status];

  return (
    <Card
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick?.()}
      className="group relative w-full h-full flex flex-col overflow-hidden cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-primary"
      onClick={onClick}
    >
      <div className={`h-1 w-full ${bar}`} />
      <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2 space-y-0">
        <div className="flex items-center gap-2 min-w-0">
          <CardTitle className="text-lg truncate">{millProps.title}</CardTitle>
          <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${pill}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
            {status === "none" ? "Няма данни" : running ? "В работа" : "Спряна"}
          </span>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
      </CardHeader>
      <CardContent className="space-y-3 flex-1 flex flex-col">
        {kpis.alarms.length > 0 && (
          <div className="flex items-start gap-2 rounded-md border border-amber-400/50 bg-amber-50 px-2 py-1.5 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{kpis.alarms.join(" · ")}</span>
          </div>
        )}

        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Лента</div>
            <div className="font-mono text-3xl font-bold leading-none">
              {Math.round(millProps.ore || 0)}
              <span className="ml-1 font-sans text-sm font-normal text-muted-foreground">t/h</span>
            </div>
            {avg > 0 && (
              <div className={`mt-1 text-xs ${Math.abs(delta) < 1 ? "text-muted-foreground" : delta > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                {delta > 0 ? "▲" : delta < 0 ? "▼" : "•"} {Math.abs(delta).toFixed(1)}% спрямо средното
              </div>
            )}
          </div>
          <div className="w-28 sm:w-32 shrink-0">
            <AnimatedGif
              state={running}
              gifSrc="/images/mill_running.gif"
              jpgSrc="/images/mill_stopped.jpg"
              altText={`Mill status: ${running ? "Running" : "Stopped"}`}
              width={128}
              height={85}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {kpiItems.map(({ icon: Icon, label, v, d, u, c }) => (
            <div key={label} className="flex items-center gap-2 rounded-lg border bg-muted/40 px-2.5 py-1.5">
              <Icon className={`h-4 w-4 shrink-0 ${c}`} />
              <div className="min-w-0">
                <div className="text-[11px] text-muted-foreground leading-tight">{label}</div>
                <div className="font-mono text-sm font-semibold leading-tight">
                  {v === null ? "—" : v.toFixed(d)}
                  <span className="ml-1 font-sans text-[11px] font-normal text-muted-foreground">{u}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
            <span>Смени</span>
            <span>
              Тотал: <span className="font-mono font-semibold text-foreground">{Math.round(millProps.total || 0)} t</span>
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {shifts.map((s) => (
              <div key={s.label}>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-muted-foreground">{s.label}</span>
                  <span className="font-mono font-semibold">{Math.round(s.v)}</span>
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-blue-400" style={{ width: `${Math.min(100, (s.v / maxShift) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
          <span className="text-xs text-muted-foreground">{showGraph ? "Тренд" : "Измервателен уред"}</span>
          <div className="flex items-center gap-2">
            <TrendingUp className={`w-4 h-4 ${showGraph ? "text-primary" : "text-muted-foreground"}`} />
            <Switch checked={showGraph} onCheckedChange={setShowGraph} aria-label="Toggle between trend chart and gauge" />
            <Gauge className={`w-4 h-4 ${!showGraph ? "text-primary" : "text-muted-foreground"}`} />
          </div>
        </div>
        <div className="w-full mt-auto flex-1 min-h-[180px]">
          {showGraph ? (
            <div className="h-full">
              <TrendChartOre
                data={{
                  values: processDataPoints(oreTrend.map((point) => point.value)),
                  timestamps: oreTrend.map((point) => point.timestamp),
                  target: gaugeData.SP,
                }}
                min={gaugeData.min}
                max={gaugeData.max}
                unit={trendUnit}
              />
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-2 sm:p-4">
              <SemiCircleOreGauge {...gaugeData} />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default MillInfo;
