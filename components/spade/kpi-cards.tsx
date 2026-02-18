'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Droplets, TrendingUp, Zap } from 'lucide-react';

interface KPICardsProps {
  globalAccuracy: number | null;
  alertCount: number;
  maxWaterLevel: number;
  dangerRegions: number;
}

export function KPICards({
  globalAccuracy,
  alertCount,
  maxWaterLevel,
  dangerRegions,
}: KPICardsProps) {
  const kpis = [
    {
      label: 'Global Accuracy',
      value: globalAccuracy !== null ? `${(globalAccuracy * 100).toFixed(1)}%` : '—',
      icon: TrendingUp,
      color: 'text-blue-600',
    },
    {
      label: 'Total Alerts',
      value: alertCount.toString(),
      icon: AlertTriangle,
      color: 'text-orange-600',
    },
    {
      label: 'Max Water Level',
      value: `${maxWaterLevel.toFixed(2)} m`,
      icon: Droplets,
      color: 'text-cyan-600',
    },
    {
      label: 'Danger Regions',
      value: dangerRegions.toString(),
      icon: Zap,
      color: 'text-red-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi) => (
        <Card key={kpi.label} className="border-l-4 border-l-background">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
              {kpi.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpi.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
