"use client";
import React, { useEffect, useMemo, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { X, Zap, Mountain, Droplets, Gauge } from "lucide-react";
import { useTagValue } from "@/hooks/useTagValue";
import { millsTags } from "@/lib/tags/mills-tags";

interface MillDetailPopupProps {
  isOpen: boolean;
  onClose: () => void;
  millName: string;
}

const extractMillNumber = (millName: string): number => {
  const match = millName.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 8;
};

const getTagId = (
  featureKey: keyof typeof millsTags,
  millNumber: number
): number | null => {
  const tagArray = millsTags[featureKey];
  if (!tagArray || !Array.isArray(tagArray)) return null;
  const name = `Mill${millNumber.toString().padStart(2, "0")}`;
  const tag = tagArray.find((t: any) => t.name === name);
  return tag?.id ?? null;
};

const useMillTag = (
  key: keyof typeof millsTags,
  millNumber: number,
  enabled: boolean
) => {
  const id = useMemo(() => getTagId(key, millNumber), [key, millNumber]);
  const { data } = useTagValue(id ?? undefined, { enabled: enabled && !!id });
  return data;
};

const fmt = (data: any, precision = 1): string =>
  !data || data.value === null || data.value === undefined
    ? "—"
    : Number(data.value).toFixed(precision);

const COLORS = {
  slurry: "#fb923c",
  water: "#38bdf8",
  fine: "#a3e635",
  steel: "#94a3b8",
};

const STYLES = `
  .flow { stroke-dasharray: 3 15; stroke-linecap: round; animation: flowmove 0.9s linear infinite; }
  .flow.rev { animation-direction: reverse; }
  @keyframes flowmove { to { stroke-dashoffset: -18; } }
  .pulse { animation: pulse 2s ease-in-out infinite; }
  @keyframes pulse { 50% { opacity: 0.35; } }
`;

const Pipe: React.FC<{
  d: string;
  color: string;
  flowing: boolean;
  width?: number;
  reverse?: boolean;
  arrow?: boolean;
}> = ({ d, color, flowing, width = 12, reverse, arrow }) => (
  <g>
    <path d={d} fill="none" stroke="#020617" strokeWidth={width + 4} strokeLinejoin="round" strokeLinecap="round" />
    <path d={d} fill="none" stroke="#1e293b" strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
    <path d={d} fill="none" stroke="#334155" strokeWidth={width / 4} strokeOpacity={0.6} strokeLinejoin="round" strokeLinecap="round" transform="translate(0,-1)" />
    {flowing && (
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width / 3}
        strokeLinejoin="round"
        className={`flow${reverse ? " rev" : ""}`}
        style={{ filter: `drop-shadow(0 0 3px ${color})` }}
      />
    )}
    {arrow && null}
  </g>
);

const ValueCard: React.FC<{
  x: number;
  y: number;
  w?: number;
  label: string;
  value: string;
  unit?: string;
  accent?: string;
}> = ({ x, y, w = 120, label, value, unit, accent = COLORS.water }) => (
  <g transform={`translate(${x},${y})`}>
    <rect width={w} height={48} rx={8} fill="#0f172a" fillOpacity={0.92} stroke="#334155" />
    <rect width={4} height={48} rx={2} fill={accent} />
    <text x={14} y={17} fontSize={10} fill="#94a3b8" fontWeight={600} letterSpacing={0.6}>
      {label}
    </text>
    <text x={14} y={38} fontSize={18} fill="#f1f5f9" fontWeight={700} fontFamily="ui-monospace, monospace">
      {value}
      {unit && (
        <tspan fontSize={10} fill="#94a3b8" dx={4} fontFamily="inherit" fontWeight={500}>
          {unit}
        </tspan>
      )}
    </text>
  </g>
);

const SensorPanel: React.FC<{
  x: number;
  y: number;
  w: number;
  title: string;
  accent: string;
  rows: [string, string, string][];
}> = ({ x, y, w, title, accent, rows }) => (
  <g transform={`translate(${x},${y})`}>
    <rect width={w} height={36 + rows.length * 24} rx={10} fill="#0f172a" fillOpacity={0.92} stroke="#334155" />
    <rect width={w} height={26} rx={10} fill={accent} fillOpacity={0.15} />
    <circle cx={14} cy={13} r={3.5} fill={accent} className="pulse" />
    <text x={26} y={17} fontSize={11} fontWeight={700} fill={accent} letterSpacing={0.8}>
      {title}
    </text>
    {rows.map(([label, value, unit], i) => (
      <g key={label} transform={`translate(0,${44 + i * 24})`}>
        <text x={14} y={0} fontSize={11} fill="#94a3b8">
          {label}
        </text>
        <text x={w - 14} y={0} fontSize={13} fill="#f1f5f9" fontWeight={700} textAnchor="end" fontFamily="ui-monospace, monospace">
          {value}
          <tspan fontSize={10} fill="#94a3b8" dx={3} fontFamily="inherit" fontWeight={500}>
            {unit}
          </tspan>
        </text>
      </g>
    ))}
  </g>
);

const Label: React.FC<React.SVGProps<SVGTextElement>> = (props) => (
  <text fontSize={12} fontWeight={700} fill="#cbd5e1" letterSpacing={1.2} textAnchor="middle" {...props} />
);

const Spin: React.FC<{ cx: number; cy: number; dur: number; on: boolean }> = ({ cx, cy, dur, on }) =>
  on ? (
    <animateTransform attributeName="transform" type="rotate" from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`} dur={`${dur}s`} repeatCount="indefinite" />
  ) : null;

const MillCharge: React.FC<{ cx: number; cy: number; on: boolean }> = ({ cx, cy, on }) => {
  const balls = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const r = 4.5 + Math.random() * 3.5;
        return {
          r,
          rho: 12 + Math.random() * (50 - r - 12),
          rel: ((205 + Math.random() * 30) * Math.PI) / 180,
          th: Math.random() * Math.PI * 1.1,
          mode: 0,
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          fill: i % 3 ? "#cbd5e1" : "#94a3b8",
        };
      }),
    [cx, cy]
  );
  const refs = useRef<(SVGCircleElement | null)[]>([]);
  const liner = useRef<SVGGElement>(null);

  useEffect(() => {
    const W = 1.8;
    const G = 110;
    let rot = 0;
    let raf = 0;
    const draw = () => {
      balls.forEach((b, i) => {
        if (b.mode === 0) {
          b.x = cx + b.rho * Math.cos(b.th);
          b.y = cy + b.rho * Math.sin(b.th);
        }
        refs.current[i]?.setAttribute("cx", b.x.toFixed(1));
        refs.current[i]?.setAttribute("cy", b.y.toFixed(1));
      });
      liner.current?.setAttribute("transform", `rotate(${((rot * 180) / Math.PI).toFixed(1)} ${cx} ${cy})`);
    };
    draw();
    if (!on) return;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      rot += W * dt;
      balls.forEach((b) => {
        if (b.mode === 0) {
          b.th += W * dt;
          if (b.th >= b.rel) {
            b.mode = 1;
            b.x = cx + b.rho * Math.cos(b.rel);
            b.y = cy + b.rho * Math.sin(b.rel);
            b.vx = -W * b.rho * Math.sin(b.rel);
            b.vy = W * b.rho * Math.cos(b.rel);
          }
          return;
        }
        b.vy += G * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const dx = b.x - cx;
        const dy = b.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dy > 0 && b.vy > 0 && dist >= b.rho) {
          b.mode = 0;
          b.th = Math.atan2(dy, dx);
        } else if (dy <= 0 && dist > 52 - b.r) {
          b.mode = 0;
          b.th = 0.2 + Math.random() * 0.5;
        }
      });
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, balls, cx, cy]);

  return (
    <g>
      <g ref={liner}>
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={cx - 2} y={cy - 54} width={4} height={8} fill="#475569" transform={`rotate(${i * 30} ${cx} ${cy})`} />
        ))}
      </g>
      {balls.map((b, i) => (
        <circle key={i} ref={(el) => { refs.current[i] = el; }} cx={cx} cy={cy} r={b.r} fill={b.fill} stroke="#475569" />
      ))}
    </g>
  );
};

const KpiTile: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  accent: string;
}> = ({ icon, label, value, unit, accent }) => (
  <div className="flex items-center gap-2 rounded-lg border border-slate-700/60 bg-slate-900/60 px-3 py-1.5 backdrop-blur">
    <div className="rounded-lg p-2" style={{ background: `${accent}22`, color: accent }}>
      {icon}
    </div>
    <div className="min-w-0">
      <div className="text-[11px] uppercase tracking-wider text-slate-400">{label}</div>
      <div className="font-mono text-base font-semibold leading-tight text-slate-100">
        {value}
        <span className="ml-1 font-sans text-xs font-normal text-slate-400">{unit}</span>
      </div>
    </div>
  </div>
);

const MillDetailPopup: React.FC<MillDetailPopupProps> = ({ isOpen, onClose, millName }) => {
  const millNumber = useMemo(() => extractMillNumber(millName), [millName]);

  const oreData = useMillTag("Ore", millNumber, isOpen);
  const waterMillData = useMillTag("WaterMill", millNumber, isOpen);
  const powerData = useMillTag("Power", millNumber, isOpen);
  const zumpfLevelData = useMillTag("ZumpfLevel", millNumber, isOpen);
  const waterZumpfData = useMillTag("WaterZumpf", millNumber, isOpen);
  const pumpRPMData = useMillTag("PumpRPM", millNumber, isOpen);
  const pulpHCData = useMillTag("PulpHC", millNumber, isOpen);
  const pressureHCData = useMillTag("PressureHC", millNumber, isOpen);
  const densityHCData = useMillTag("DensityHC", millNumber, isOpen);
  const psi80Data = useMillTag("PSI80", millNumber, isOpen);
  const psi200Data = useMillTag("PSI200", millNumber, isOpen);

  const hasData = powerData?.value !== undefined && powerData?.value !== null;
  const running = hasData && Number(powerData.value) > 5;
  const pumpRunning = Number(pumpRPMData?.value ?? 0) > 5;
  const oreOn = Number(oreData?.value ?? 0) > 0.5;
  const waterMillOn = Number(waterMillData?.value ?? 0) > 0.1;
  const waterZumpfOn = Number(waterZumpfData?.value ?? 0) > 0.1;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[90vw] max-w-[980px] h-[82vh] max-h-[680px] flex flex-col p-0 gap-0 overflow-hidden border-slate-700/70 bg-slate-950 shadow-2xl shadow-black/60">
        <DialogHeader className="relative flex-row items-center gap-4 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 px-5 py-2.5 space-y-0">
          <DialogTitle className="text-xl font-semibold tracking-wide text-slate-100">{millName}</DialogTitle>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
              !hasData
                ? "border-slate-600 bg-slate-800 text-slate-400"
                : running
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                : "border-red-500/40 bg-red-500/10 text-red-400"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                !hasData ? "bg-slate-500" : running ? "bg-emerald-400 animate-pulse" : "bg-red-500"
              }`}
            />
            {!hasData ? "Няма данни" : running ? "В работа" : "Спряна"}
          </span>
          <button
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg border border-slate-700 bg-slate-800/80 p-2 transition-colors hover:bg-slate-700"
            aria-label="Close"
          >
            <X className="h-5 w-5 text-slate-200" />
          </button>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 border-b border-slate-800 bg-slate-950 px-5 py-2 md:grid-cols-4">
          <KpiTile icon={<Zap className="h-5 w-5" />} label="Мощност" value={fmt(powerData, 0)} unit="kW" accent="#fbbf24" />
          <KpiTile icon={<Mountain className="h-5 w-5" />} label="Разход руда" value={fmt(oreData, 0)} unit="t/h" accent="#fb923c" />
          <KpiTile icon={<Droplets className="h-5 w-5" />} label="Вода в мелницата" value={fmt(waterMillData, 1)} unit="m³/h" accent="#38bdf8" />
          <KpiTile icon={<Gauge className="h-5 w-5" />} label="-80 мк" value={fmt(psi80Data, 1)} unit="%" accent="#a3e635" />
        </div>

        <div className="min-h-0 flex-1 bg-[radial-gradient(ellipse_at_center,#0f172a_0%,#020617_75%)] p-2">
          <svg viewBox="0 20 1000 700" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
            <style>{STYLES}</style>
            <defs>
              <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="1" fill="#1e293b" />
              </pattern>
              <linearGradient id="shell" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="35%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <linearGradient id="motor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fcd34d" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
              <linearGradient id="cyc" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="45%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
              <linearGradient id="liquid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.55" />
              </linearGradient>
              <clipPath id="drumWindow">
                <circle cx="360" cy="230" r="54" />
              </clipPath>
              <clipPath id="tankClip">
                <rect x="384" y="414" width="112" height="102" rx="6" />
              </clipPath>
            </defs>

            <rect x="0" y="20" width="1000" height="700" fill="url(#dots)" />

            {/* PIPES */}
            <Pipe d="M 100 124 V 290 H 250" color={COLORS.slurry} flowing={running && oreOn} />
            <Pipe d="M 840 186 H 215 V 290" color={COLORS.slurry} flowing={running} width={10} />
            <Pipe d="M 500 650 H 960 V 88 H 866" color={COLORS.slurry} flowing={pumpRunning} width={10} />
            <Pipe d="M 840 53 V 42 H 985" color={COLORS.fine} flowing={running} width={10} />
            <g transform="translate(0,60)">
              <Pipe d="M 160 322 H 215 V 230" color={COLORS.water} flowing={running && waterMillOn} width={8} />
              <Pipe d="M 430 305 V 414" color={COLORS.slurry} flowing={running} />
              <Pipe d="M 130 480 H 384" color={COLORS.water} flowing={waterZumpfOn} width={8} />
              <Pipe d="M 440 516 V 546" color={COLORS.slurry} flowing={pumpRunning} width={10} />
            </g>

            {/* HOPPER */}
            <g transform="translate(23,62)">
              {[0, 1, 2, 3].map((i) => (
                <g key={i} transform={`translate(${i * 40},0)`}>
                  <path d="M 0 0 H 34 L 26 52 H 8 Z" fill="#0f172a" stroke="#64748b" strokeWidth={2} strokeLinejoin="round" />
                  <path d="M 4 12 H 30 L 24 48 H 10 Z" fill="#78716c" fillOpacity={0.55} />
                  <circle cx={14} cy={30} r={2.5} fill="#a8a29e" />
                  <circle cx={22} cy={38} r={2} fill="#d6d3d1" />
                </g>
              ))}
              <rect x={0} y={56} width={154} height={8} rx={3} fill="#334155" stroke="#0f172a" />
              <Label x={77} y={-8}>БУНКЕРИ</Label>
            </g>
            <ValueCard x={30} y={165} w={140} label="РАЗХОД РУДА" value={fmt(oreData, 0)} unit="t/h" accent={COLORS.slurry} />

            <g transform="translate(0,60)">
            <ValueCard x={30} y={300} w={130} label="ВОДА В МЕЛНИЦАТА" value={fmt(waterMillData, 1)} unit="m³/h" />

            {/* BALL MILL */}
            <g>
              <rect x={232} y={212} width={20} height={36} rx={4} fill="#475569" stroke="#0f172a" strokeWidth={2} />
              <rect x={468} y={212} width={20} height={36} rx={4} fill="#475569" stroke="#0f172a" strokeWidth={2} />
              <rect x={250} y={150} width={220} height={160} rx={30} fill="url(#shell)" stroke="#0f172a" strokeWidth={2} />
              <rect x={290} y={150} width={14} height={160} fill="#334155" fillOpacity={0.7} />
              <rect x={416} y={150} width={14} height={160} fill="#334155" fillOpacity={0.7} />
              {[165, 190, 215, 240, 265, 290].map((y) => (
                <g key={y}>
                  <circle cx={297} cy={y} r={2.2} fill="#0f172a" />
                  <circle cx={423} cy={y} r={2.2} fill="#0f172a" />
                </g>
              ))}
              <circle cx={360} cy={230} r={60} fill="#0b1220" stroke="#64748b" strokeWidth={3} />
              <g clipPath="url(#drumWindow)">
                <circle cx={360} cy={230} r={54} fill="#111827" />
                <MillCharge cx={360} cy={230} on={running} />
              </g>
              <Label x={340} y={332} fill="#fbbf24" fontSize={14}>ТОПКОВА МЕЛНИЦА</Label>
            </g>

            {/* MOTOR */}
            <g>
              <rect x={488} y={224} width={52} height={12} fill="#64748b" stroke="#0f172a" />
              <circle cx={500} cy={230} r={9} fill="#475569" stroke="#94a3b8" strokeWidth={2} />
              <rect x={530} y={190} width={120} height={80} rx={14} fill="url(#motor)" stroke="#78350f" strokeWidth={2} />
              {[548, 566, 584, 602, 620].map((x) => (
                <rect key={x} x={x} y={197} width={5} height={66} rx={2} fill="#78350f" opacity={0.35} />
              ))}
              <rect x={520} y={270} width={140} height={10} rx={3} fill="#334155" stroke="#0f172a" />
              <circle cx={650} cy={230} r={12} fill="#78350f" />
              <g>
                <Spin cx={650} cy={230} dur={0.6} on={running} />
                {[0, 90, 180, 270].map((a) => (
                  <line key={a} x1={650} y1={230} x2={650 + 10 * Math.cos((a * Math.PI) / 180)} y2={230 + 10 * Math.sin((a * Math.PI) / 180)} stroke="#fde68a" strokeWidth={2.5} />
                ))}
              </g>
              <Label x={590} y={178} fill="#fbbf24">ДВИГАТЕЛ</Label>
            </g>
            <ValueCard x={540} y={290} w={100} label="МОЩНОСТ" value={fmt(powerData, 0)} unit="kW" accent="#fbbf24" />

            <Label x={460} y={118} fontSize={11} fill={COLORS.slurry}>СЛИВ</Label>
            <Label x={720} y={574} fontSize={11} fill={COLORS.slurry}>ПУЛП КЪМ ХЦ</Label>

            {/* SUMP */}
            <g>
              <rect x={380} y={410} width={120} height={110} rx={10} fill="#0b1220" stroke="#64748b" strokeWidth={2} />
              <g clipPath="url(#tankClip)">
                <g transform="translate(384,440)">
                  <path d={`M -40 0 q 10 -5 20 0 ${"t 20 0 ".repeat(9)} V 90 H -40 Z`} fill="url(#liquid)">
                    <animateTransform attributeName="transform" type="translate" from="0 0" to="40 0" dur="2.4s" repeatCount="indefinite" />
                  </path>
                </g>
              </g>
              <Label x={440} y={402} fontSize={11}>ЗУМПФ</Label>
            </g>
            <ValueCard x={515} y={440} w={100} label="НИВО" value={fmt(zumpfLevelData, 0)} unit="mm" />
            <ValueCard x={20} y={456} w={110} label="ВОДА В ЗУМПФ" value={fmt(waterZumpfData, 1)} unit="m³/h" />

            {/* PUMP */}
            <g transform="translate(440,590)">
              <rect x={-150} y={34} width={210} height={8} rx={3} fill="#334155" stroke="#0f172a" />
              <rect x={-150} y={-22} width={56} height={44} rx={8} fill="url(#motor)" stroke="#78350f" strokeWidth={2} />
              {[-140, -130, -120, -110, -102].map((x) => (
                <rect key={x} x={x} y={-17} width={3} height={34} rx={1} fill="#78350f" opacity={0.35} />
              ))}
              <rect x={-96} y={-9} width={10} height={18} rx={2} fill="#64748b" stroke="#0f172a" />
              <rect x={-86} y={-4} width={30} height={8} fill="#94a3b8" stroke="#0f172a" />
              <rect x={-64} y={-14} width={34} height={28} rx={5} fill="#475569" stroke="#0f172a" strokeWidth={2} />
              <rect x={-9} y={-44} width={18} height={16} fill="#475569" stroke="#0f172a" strokeWidth={1.5} />
              <rect x={-14} y={-48} width={28} height={5} rx={1} fill="#64748b" stroke="#0f172a" />
              <rect x={18} y={-9} width={34} height={18} fill="#475569" stroke="#0f172a" strokeWidth={1.5} />
              <rect x={50} y={-13} width={6} height={26} rx={1} fill="#64748b" stroke="#0f172a" />
              <circle r={31} fill="#1e293b" stroke="#38bdf8" strokeWidth={2.5} />
              <circle r={31} fill="none" stroke="#0f172a" strokeWidth={1} strokeDasharray="2 5" />
              {[0, 90, 180, 270].map((a) => (
                <circle key={a} cx={27 * Math.cos((a * Math.PI) / 180)} cy={27 * Math.sin((a * Math.PI) / 180)} r={2} fill="#94a3b8" />
              ))}
              <circle r={23} fill="#0b1220" stroke="#475569" />
              <g>
                <Spin cx={0} cy={0} dur={1} on={pumpRunning} />
                {[0, 60, 120, 180, 240, 300].map((a) => (
                  <path
                    key={a}
                    d={`M 0 0 L ${16 * Math.cos(((a - 20) * Math.PI) / 180)} ${16 * Math.sin(((a - 20) * Math.PI) / 180)} Q ${21 * Math.cos((a * Math.PI) / 180)} ${21 * Math.sin((a * Math.PI) / 180)} ${16 * Math.cos(((a + 20) * Math.PI) / 180)} ${16 * Math.sin(((a + 20) * Math.PI) / 180)} Z`}
                    fill="#38bdf8"
                    opacity={0.85}
                  />
                ))}
              </g>
              <circle r={5} fill="#475569" stroke="#38bdf8" strokeWidth={2} />
            </g>
            <Label x={440} y={640} fontSize={11}>ПОМПА</Label>
            <ValueCard x={150} y={566} w={110} label="ОБОРОТИ" value={fmt(pumpRPMData, 0)} unit="rpm" />

            <SensorPanel
              x={690}
              y={400}
              w={220}
              title="СЕНЗОРИ ПРЕДИ ЦИКЛОН"
              accent={COLORS.water}
              rows={[
                ["Дебит пулп", fmt(pulpHCData, 0), "m³/h"],
                ["Налягане", fmt(pressureHCData, 1), "bar"],
                ["Плътност", fmt(densityHCData, 0), "kg/m³"],
              ]}
            />
            </g>

            {/* HYDROCYCLONE */}
            <g transform="translate(840,38)">
              <rect x={-8} y={15} width={16} height={30} fill="#334155" stroke="#94a3b8" strokeWidth={2} />
              <ellipse cx={0} cy={15} rx={8} ry={3} fill="#64748b" />
              <ellipse cx={0} cy={35} rx={28} ry={8} fill="#64748b" stroke="#94a3b8" strokeWidth={2} />
              <rect x={-28} y={35} width={56} height={28} fill="url(#cyc)" />
              <path d="M -28 63 L 0 150 L 28 63 Z" fill="url(#cyc)" stroke="#94a3b8" strokeWidth={2} strokeLinejoin="round" />
              <ellipse cx={0} cy={63} rx={28} ry={8} fill="#475569" stroke="#94a3b8" strokeWidth={2} />
              {running &&
                [0, 1, 2].map((i) => (
                  <ellipse key={i} cx={0} cy={80 + i * 20} rx={16 - i * 5} ry={3.5 - i * 0.8} fill="none" stroke="#38bdf8" strokeWidth={1.5} opacity={0.7}>
                    <animate attributeName="rx" values={`${16 - i * 5};${7 - i * 2};${16 - i * 5}`} dur={`${1.2 + i * 0.3}s`} repeatCount="indefinite" />
                  </ellipse>
                ))}
            </g>
            <Label x={864} y={150} textAnchor="start" fontSize={10}>ХИДРОЦИКЛОН</Label>
            <Label x={912} y={32} fontSize={10} fill={COLORS.fine}>ПУЛП КЪМ ФЛОТАЦИЯ</Label>

            <SensorPanel
              x={640}
              y={40}
              w={150}
              title="PSM300"
              accent={COLORS.slurry}
              rows={[
                ["-80 мк", fmt(psi80Data, 1), "%"],
                ["+200 мк", fmt(psi200Data, 1), "%"],
              ]}
            />
          </svg>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MillDetailPopup;
