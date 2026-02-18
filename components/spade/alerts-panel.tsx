'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';

interface Alert {
  id: string;
  type: 'ALERT' | 'CLEAR';
  regionId: number;
  waterLevel: number;
  threshold: number;
  timestamp: string;
  count?: number;
}

interface AlertsPanelProps {
  alerts: Alert[];
  onClear: (id: string) => void;
}

export function AlertsPanel({ alerts, onClear }: AlertsPanelProps) {
  const displayAlerts = alerts.slice(-20); // Show last 20

  return (
    <Card className="max-h-96 flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          Recent Alerts ({alerts.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto">
        {displayAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
            <CheckCircle2 className="h-8 w-8 mb-2" />
            <p className="text-sm">No alerts yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {displayAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border-l-4 flex items-start justify-between gap-2 ${
                  alert.type === 'ALERT'
                    ? 'border-l-red-500 bg-red-50 dark:bg-red-950/20'
                    : 'border-l-green-500 bg-green-50 dark:bg-green-950/20'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      variant={alert.type === 'ALERT' ? 'destructive' : 'default'}
                      className="text-xs"
                    >
                      {alert.type === 'ALERT' ? 'ALERT' : 'CLEAR'}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Region {alert.regionId}
                    </span>
                    {alert.count && alert.count > 1 && (
                      <span className="text-xs font-semibold bg-yellow-200 dark:bg-yellow-900 px-1.5 py-0.5 rounded">
                        ×{alert.count}
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-mono mb-1">
                    {alert.waterLevel.toFixed(2)} m {alert.type === 'ALERT' ? '↑' : '↓'} {alert.threshold.toFixed(2)} m
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatDistanceToNow(parseISO(alert.timestamp), { addSuffix: true })}
                  </div>
                </div>
                <button
                  onClick={() => onClear(alert.id)}
                  className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded transition-colors flex-shrink-0"
                  aria-label="Dismiss alert"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
