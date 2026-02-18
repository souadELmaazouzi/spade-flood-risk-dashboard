'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Network, Upload, Download, GitMerge, CheckCircle2 } from 'lucide-react';

interface ParamServerStatus {
  status: 'idle' | 'collecting' | 'aggregating' | 'ready';
  paramsReceived: number;
  totalParams: number;
  aggregationProgress: number;
  lastUpdate?: string;
  modelAccuracy?: number;
  updateCount: number;
}

interface ParameterServerProps {
  ceaStatus: ParamServerStatus;
}

export function ParameterServer({ ceaStatus }: ParameterServerProps) {
  const statusColors = {
    idle: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    collecting: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    aggregating: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    ready: 'bg-green-500/10 text-green-400 border-green-500/20',
  };

  const statusLabels = {
    idle: 'Idle',
    collecting: 'Collecting Parameters',
    aggregating: 'Aggregating',
    ready: 'Global Model Ready',
  };

  return (
    <Card className="border border-purple-500/20 bg-gradient-to-br from-purple-950/20 to-transparent">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5 text-purple-400" />
            <CardTitle>Parameter Server (CEA)</CardTitle>
          </div>
          <Badge variant="outline" className={statusColors[ceaStatus.status]}>
            {statusLabels[ceaStatus.status]}
          </Badge>
        </div>
        <CardDescription>Federated learning model aggregation</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Parameters Collection */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Download className="h-4 w-4 text-blue-400" />
              Parameters Collected
            </div>
            <span className="text-sm text-gray-400">
              {ceaStatus.paramsReceived} / {ceaStatus.totalParams}
            </span>
          </div>
          <Progress
            value={
              ceaStatus.totalParams > 0
                ? (ceaStatus.paramsReceived / ceaStatus.totalParams) * 100
                : 0
            }
            className="h-2"
          />
        </div>

        {/* Aggregation Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium">
              <GitMerge className="h-4 w-4 text-green-400" />
              Aggregation Progress
            </div>
            <span className="text-sm text-gray-400">{ceaStatus.aggregationProgress}%</span>
          </div>
          <Progress value={ceaStatus.aggregationProgress} className="h-2" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-700/50">
          <div className="space-y-1">
            <div className="text-xs text-gray-500">Model Updates</div>
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-orange-400" />
              <span className="text-lg font-mono font-semibold">{ceaStatus.updateCount}</span>
            </div>
          </div>
          {ceaStatus.modelAccuracy !== undefined && (
            <div className="space-y-1">
              <div className="text-xs text-gray-500">Global Accuracy</div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-400" />
                <span className="text-lg font-mono font-semibold">
                  {ceaStatus.modelAccuracy.toFixed(1)}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Last Update */}
        {ceaStatus.lastUpdate && (
          <div className="text-xs text-gray-500 border-t border-gray-700/50 pt-2">
            Last update: {new Date(ceaStatus.lastUpdate).toLocaleTimeString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
