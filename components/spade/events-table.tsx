'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow, parseISO } from 'date-fns';

interface Event {
  type: string;
  timestamp: string;
  source: string;
  message: string;
  data: Record<string, unknown>;
}

interface EventsTableProps {
  events: Event[];
}

const eventColorMap: Record<string, string> = {
  SIMULATION_START: 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-100',
  SIMULATION_END: 'bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100',
  RISK_STREAM_START: 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-100',
  RISK_STREAM_UPDATE: 'bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-100',
  WATER_SENSOR_START: 'bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-100',
  WATER_LEVEL_UPDATE: 'bg-cyan-50 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-100',
  WATER_LEVEL_ALERT: 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-100',
  WATER_LEVEL_CLEAR: 'bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-100',
  TRAINING_START: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-100',
  TRAINING_COMPLETE: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-100',
  AGGREGATION_START: 'bg-orange-100 dark:bg-orange-950 text-orange-800 dark:text-orange-100',
  AGGREGATION_COMPLETE: 'bg-orange-100 dark:bg-orange-950 text-orange-800 dark:text-orange-100',
  GLOBAL_MODEL_READY: 'bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-100',
  PARAMS_SENT: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-100',
  PARAMS_RECEIVED: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-100',
  CEA_START: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-100',
};

export function EventsTable({ events }: EventsTableProps) {
  const displayEvents = events.slice(-50); // Show last 50 events

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Event Timeline ({events.length} total)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-24">Time</TableHead>
                <TableHead className="w-32">Type</TableHead>
                <TableHead className="w-24">Source</TableHead>
                <TableHead>Message</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayEvents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    Waiting for events...
                  </TableCell>
                </TableRow>
              ) : (
                displayEvents.map((event, idx) => (
                  <TableRow key={`${event.timestamp}-${idx}`} className="hover:bg-muted/50">
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {formatDistanceToNow(parseISO(event.timestamp), { addSuffix: false })}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-xs font-mono ${
                          eventColorMap[event.type] || 'bg-gray-100 dark:bg-gray-900'
                        }`}
                      >
                        {event.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {event.source}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground truncate">
                      {event.message}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
