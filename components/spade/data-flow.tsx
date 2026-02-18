'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Database, ArrowRight } from 'lucide-react';

interface DataFlowMetrics {
  requestCount: number;
  responseCount: number;
  averageLatency: number;
  totalDataTransferred: number; // in KB
  activeConnections: number;
}

interface DataFlowProps {
  metrics: DataFlowMetrics;
}

export function DataFlow({ metrics }: DataFlowProps) {
  const successRate =
    metrics.requestCount > 0 ? ((metrics.responseCount / metrics.requestCount) * 100).toFixed(1) : '0';

  return (
    <Card className="border border-cyan-500/20 bg-gradient-to-br from-cyan-950/20 to-transparent">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-cyan-400" />
            <CardTitle>Data Flow</CardTitle>
          </div>
          <Badge variant="outline" className="text-cyan-400 border-cyan-400/50">
            {metrics.activeConnections} Active
          </Badge>
        </div>
        <CardDescription>Client-Server data exchange metrics</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {/* Requests */}
          <div className="space-y-2">
            <div className="text-xs text-gray-500 uppercase font-semibold tracking-wide">
              Requests
            </div>
            <div className="text-2xl font-mono font-bold text-cyan-400">
              {metrics.requestCount}
            </div>
            <div className="text-xs text-gray-500">Total data requests sent</div>
          </div>

          {/* Responses */}
          <div className="space-y-2">
            <div className="text-xs text-gray-500 uppercase font-semibold tracking-wide">
              Responses
            </div>
            <div className="text-2xl font-mono font-bold text-green-400">
              {metrics.responseCount}
            </div>
            <div className="text-xs text-gray-500">Successful responses received</div>
          </div>

          {/* Success Rate */}
          <div className="space-y-2">
            <div className="text-xs text-gray-500 uppercase font-semibold tracking-wide">
              Success Rate
            </div>
            <div className="text-2xl font-mono font-bold text-orange-400">{successRate}%</div>
            <div className="text-xs text-gray-500">Response completion rate</div>
          </div>

          {/* Latency */}
          <div className="space-y-2">
            <div className="text-xs text-gray-500 uppercase font-semibold tracking-wide">
              Avg Latency
            </div>
            <div className="text-2xl font-mono font-bold text-purple-400">
              {metrics.averageLatency}ms
            </div>
            <div className="text-xs text-gray-500">Average response time</div>
          </div>

          {/* Data Transferred */}
          <div className="col-span-2 space-y-2 border-t border-gray-700/50 pt-4">
            <div className="text-xs text-gray-500 uppercase font-semibold tracking-wide">
              Total Data Transferred
            </div>
            <div className="flex items-center gap-2">
              <div className="text-3xl font-mono font-bold text-blue-400">
                {(metrics.totalDataTransferred / 1024).toFixed(2)} MB
              </div>
              <ArrowRight className="h-5 w-5 text-gray-500" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
