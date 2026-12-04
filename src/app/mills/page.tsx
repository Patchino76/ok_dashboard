"use client";
import React, { useState, useMemo, useEffect } from "react";
import MillDetailPopup from "./MillDetailPopup";
import { MillCard } from "./MillCard";
import { MillsOverview } from "./MillsOverview";
import { MillsTable } from "./MillsTable";
import { millsNames } from "@/lib/tags/mills-tags";
import { LayoutGrid, Table2, Moon, Sun } from "lucide-react";

const parameterOptions = [
  { value: "ore", label: "Руда (t/h)" },
  { value: "WaterMill", label: "Вода мелница (m³/h)" },
  { value: "WaterZumpf", label: "Вода зумпф (m³/h)" },
  { value: "Power", label: "Мощност (kW)" },
  { value: "ZumpfLevel", label: "Ниво зумпф (mm)" },
  { value: "PressureHC", label: "Налягане ХЦ (bar)" },
  { value: "DensityHC", label: "Плътност ХЦ (kg/cm³)" },
  { value: "PulpHC", label: "Пулп ХЦ (m³/h)" },
];

const ranges: { label: string; hours: number | undefined }[] = [
  { label: "Смяна", hours: undefined },
  { label: "1ч", hours: 1 },
  { label: "8ч", hours: 8 },
  { label: "24ч", hours: 24 },
];

const seg = (active: boolean) =>
  `whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition-colors ${
    active ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted"
  }`;

export default function MillsPage() {
  const millsList = useMemo(() => millsNames.map((mill) => mill.en), []);
  const [selectedParameter, setSelectedParameter] = useState("ore");
  const [selectedMill, setSelectedMill] = useState<string | null>(null);
  const [view, setView] = useState<"cards" | "table">("cards");
  const [hours, setHours] = useState<number | undefined>(undefined);

  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(localStorage.getItem("mills-theme") === "dark");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("mills-theme", dark ? "dark" : "light");
    return () => document.documentElement.classList.remove("dark");
  }, [dark]);

  const getMillBgName = (enName: string) =>
    millsNames.find((m) => m.en === enName)?.bg || enName;

  return (
    <div className="container mx-auto px-4 py-4 sm:py-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Мелнично</h1>
        <div className="flex items-center gap-2">
        <button
          onClick={() => setDark((d) => !d)}
          aria-label="Toggle dark theme"
          className="rounded-full border bg-background p-2 text-muted-foreground hover:bg-muted"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <div className="inline-flex rounded-full border bg-background p-0.5">
          {(
            [
              ["cards", LayoutGrid, "Карти"],
              ["table", Table2, "Таблица"],
            ] as const
          ).map(([v, Icon, l]) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-label={l}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${
                view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{l}</span>
            </button>
          ))}
        </div>
        </div>
      </div>

      <MillsOverview mills={millsList} />

      {view === "cards" && (
        <div className="mb-4 space-y-2">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {parameterOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setSelectedParameter(opt.value)}
                className={seg(opt.value === selectedParameter)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-500">Период:</span>
            {ranges.map((r) => (
              <button key={r.label} onClick={() => setHours(r.hours)} className={seg(r.hours === hours)}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {view === "cards" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6 xl:grid-cols-3 2xl:grid-cols-4">
          {millsList.map((mill) => (
            <MillCard
              key={`${mill}-${selectedParameter}-${hours}`}
              mill={mill}
              selectedParameter={selectedParameter}
              hours={hours}
              trendUnit={/\(([^)]+)\)/.exec(parameterOptions.find((p) => p.value === selectedParameter)?.label ?? "")?.[1]}
              onClick={() => setSelectedMill(mill)}
            />
          ))}
        </div>
      ) : (
        <MillsTable mills={millsList} getBg={getMillBgName} onSelect={setSelectedMill} />
      )}

      <MillDetailPopup
        isOpen={selectedMill !== null}
        onClose={() => setSelectedMill(null)}
        millName={selectedMill ? getMillBgName(selectedMill) : ""}
      />
    </div>
  );
}
