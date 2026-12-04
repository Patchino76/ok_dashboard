"use client";

import React from "react";
import { useMillsTrendByTag, useMills } from "@/lib/hooks/useMills";
import MillInfo from "./MillInfo";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface MillCardProps {
  mill: string;
  selectedParameter: string;
  hours?: number;
  trendUnit?: string;
  onClick: () => void;
}

export function MillCard({ mill, selectedParameter, hours, trendUnit, onClick }: MillCardProps) {
  const millQ = useMills(mill);
  const trendQ = useMillsTrendByTag(mill, selectedParameter, 500, 20, hours);
  const millData = millQ.data;
  const trendData = trendQ.data;

  if (millQ.isLoading || trendQ.isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="h-[560px] space-y-4 pt-6 animate-pulse">
          <div className="h-6 w-1/2 rounded bg-muted" />
          <div className="h-10 w-1/3 rounded bg-muted" />
          <div className="grid grid-cols-2 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 rounded bg-muted" />
            ))}
          </div>
          <div className="h-10 rounded bg-muted" />
          <div className="h-[180px] rounded bg-muted" />
        </CardContent>
      </Card>
    );
  }

  if (millQ.error || trendQ.error || !millData || !trendData) {
    return (
      <Card className="w-full">
        <CardContent className="flex h-[560px] flex-col items-center justify-center gap-3">
          <p className="text-destructive">Грешка при зареждане на данните</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              millQ.refetch();
              trendQ.refetch();
            }}
          >
            Опитай отново
          </Button>
        </CardContent>
      </Card>
    );
  }

  return <MillInfo mill={mill} millProps={millData} oreTrend={trendData} trendUnit={trendUnit} onClick={onClick} />;
}
