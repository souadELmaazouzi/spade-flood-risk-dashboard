'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, Brain } from 'lucide-react';

interface RegionCardProps {
  regionId: number;
  waterLevel: number;
  threshold: number;
  isDanger: boolean;

  // ✅ NEW: ML probability (0..1)
  mlProba?: number;

  features: {
    rain_mm_h: number;
    soil_moisture: number;
    river_flow: number;
    river_speed: number;
  };
  neighbors: number[];
}

function getMlLabel(p?: number) {
  if (typeof p !== 'number' || Number.isNaN(p)) return null;
  if (p >= 0.75) return { label: 'ML HIGH', variant: 'destructive' as const };
  if (p >= 0.50) return { label: 'ML MEDIUM', variant: 'secondary' as const };
  return { label: 'ML LOW', variant: 'default' as const };
}

export function RegionCard({
  regionId,
  waterLevel,
  threshold,
  isDanger,
  mlProba,
  
  features,
  neighbors,
}: RegionCardProps) {
  const fillPercentage = Math.min((waterLevel / (threshold * 1.5)) * 100, 100);
  const isAboveThreshold = waterLevel >= threshold;

  const mlInfo = getMlLabel(mlProba);
  const mlPercent = typeof mlProba === 'number' && !Number.isNaN(mlProba) ? Math.round(mlProba * 100) : null;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg">Region {regionId}</CardTitle>

          <div className="flex items-center gap-2">
            {/* ✅ ML Badge */}
            {mlInfo && (
              <Badge variant={mlInfo.variant} className="flex items-center gap-1">
                <Brain className="h-3 w-3" />
                {mlInfo.label}
                {mlPercent !== null ? ` • ${mlPercent}%` : ''}
              </Badge>
            )}

            {/* ✅ Water Status Badge */}
            <Badge
              variant={isDanger ? 'destructive' : 'default'}
              className="flex items-center gap-1"
            >
              {isDanger ? (
                <>
                  <AlertTriangle className="h-3 w-3" />
                  DANGER
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  OK
                </>
              )}
            </Badge>
          </div>
        </div>

        {/* ✅ ML line (small) */}
        {mlPercent !== null && (
          <div className="text-xs text-muted-foreground mt-1">
            ML Flood Probability: <span className="font-mono font-semibold">{mlPercent}%</span> (threshold: 75%)
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Water Level Gauge */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Water Level</span>
            <span className="text-sm font-mono">
              {waterLevel.toFixed(2)} / {threshold.toFixed(2)} m
            </span>
          </div>

          <div className="relative h-8 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isAboveThreshold ? 'bg-red-500' : 'bg-cyan-500'
              }`}
              style={{ width: `${fillPercentage}%` }}
            />
          </div>

          {isAboveThreshold && (
            <div className="text-xs text-red-600 dark:text-red-400 font-semibold">
              ⚠️ Above threshold ({(waterLevel - threshold).toFixed(2)} m over)
            </div>
          )}
        </div>

        {/* Risk Features */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted-foreground">Risk Features</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-muted p-2 rounded">
              <div className="text-xs text-muted-foreground">Rain</div>
              <div className="font-mono font-semibold">{features.rain_mm_h.toFixed(1)} mm/h</div>
            </div>

            <div className="bg-muted p-2 rounded">
              <div className="text-xs text-muted-foreground">Soil Moisture</div>
              <div className="font-mono font-semibold">
                {(features.soil_moisture * 100).toFixed(0)}%
              </div>
            </div>

            <div className="bg-muted p-2 rounded">
              <div className="text-xs text-muted-foreground">River Flow</div>
              <div className="font-mono font-semibold">{features.river_flow.toFixed(0)} m³/s</div>
            </div>

            <div className="bg-muted p-2 rounded">
              <div className="text-xs text-muted-foreground">River Speed</div>
              <div className="font-mono font-semibold">{features.river_speed.toFixed(2)} m/s</div>
            </div>
          </div>
        </div>

        {/* Neighbor Relations */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted-foreground">Neighbors</p>
          <div className="flex items-center gap-2 text-sm">
            {neighbors.length > 0 ? (
              <>
                <span className="text-muted-foreground">Connected to:</span>
                <span className="font-mono font-semibold">{neighbors.map((n) => `R${n}`).join(', ')}</span>
              </>
            ) : (
              <span className="text-muted-foreground text-xs">No neighbors</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
