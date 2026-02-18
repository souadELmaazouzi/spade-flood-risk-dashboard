'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface NeighborDiagramProps {
  dangerRegions: number[];
}

export function NeighborDiagram({ dangerRegions }: NeighborDiagramProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Region Topology (P2P Neighbors)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center gap-4 py-8">
          {/* Region 0 */}
          <div className="flex flex-col items-center gap-2">
            <div
              className={`h-12 w-12 rounded-full flex items-center justify-center font-semibold text-white text-lg transition-all ${
                dangerRegions.includes(0)
                  ? 'bg-red-600 ring-2 ring-red-400 shadow-lg'
                  : 'bg-cyan-600'
              }`}
            >
              R0
            </div>
            {dangerRegions.includes(0) && (
              <Badge variant="destructive" className="text-xs">
                DANGER
              </Badge>
            )}
          </div>

          {/* Line between R0 and R1 */}
          <div className="h-1 w-8 bg-gray-300 dark:bg-gray-600"></div>

          {/* Region 1 */}
          <div className="flex flex-col items-center gap-2">
            <div
              className={`h-12 w-12 rounded-full flex items-center justify-center font-semibold text-white text-lg transition-all ${
                dangerRegions.includes(1)
                  ? 'bg-red-600 ring-2 ring-red-400 shadow-lg'
                  : 'bg-purple-600'
              }`}
            >
              R1
            </div>
            {dangerRegions.includes(1) && (
              <Badge variant="destructive" className="text-xs">
                DANGER
              </Badge>
            )}
          </div>

          {/* Line between R1 and R2 */}
          <div className="h-1 w-8 bg-gray-300 dark:bg-gray-600"></div>

          {/* Region 2 */}
          <div className="flex flex-col items-center gap-2">
            <div
              className={`h-12 w-12 rounded-full flex items-center justify-center font-semibold text-white text-lg transition-all ${
                dangerRegions.includes(2)
                  ? 'bg-red-600 ring-2 ring-red-400 shadow-lg'
                  : 'bg-pink-600'
              }`}
            >
              R2
            </div>
            {dangerRegions.includes(2) && (
              <Badge variant="destructive" className="text-xs">
                DANGER
              </Badge>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-800 text-xs text-muted-foreground space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-cyan-600"></div>
            <span>Region 0 (Normal)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-purple-600"></div>
            <span>Region 1 (Normal)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-pink-600"></div>
            <span>Region 2 (Normal)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-red-600"></div>
            <span>Region (Danger - Threshold Exceeded)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
