'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Activity, CheckCircle2, Clock } from 'lucide-react';

interface TrainingStatus {
  regionId: number;
  status: 'idle' | 'training' | 'complete';
  progress: number;
  accuracy?: number;
  startTime?: string;
  endTime?: string;
}

interface TrainingProgressProps {
  trainingSessions: TrainingStatus[];
}

export function TrainingProgress({ trainingSessions }: TrainingProgressProps) {
  const activeTraining = trainingSessions.filter((t) => t.status === 'training');
  const completeTraining = trainingSessions.filter((t) => t.status === 'complete');

  return (
    <Card className="border border-blue-500/20 bg-gradient-to-br from-blue-950/20 to-transparent">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-400" />
            <CardTitle>Local Training (LPA)</CardTitle>
          </div>
          <Badge variant="outline" className="text-blue-400 border-blue-400/50">
            {activeTraining.length} Active
          </Badge>
        </div>
        <CardDescription>ML model training progress per region</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {trainingSessions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Waiting for training to start...</p>
          </div>
        ) : (
          trainingSessions.map((session) => (
            <div key={session.regionId} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-medium text-sm">Region {session.regionId}</div>
                <div className="flex items-center gap-2">
                  {session.status === 'complete' && (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="text-xs text-green-400">Complete</span>
                    </>
                  )}
                  {session.status === 'training' && (
                    <span className="text-xs text-blue-400 animate-pulse">Training...</span>
                  )}
                  {session.accuracy !== undefined && (
                    <span className="text-xs text-gray-400 font-mono">
                      Accuracy: {session.accuracy.toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>
              <Progress value={session.progress} className="h-2" />
              <div className="text-xs text-gray-500 text-right">{session.progress}%</div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
