'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DataPoint {
  time: string;
  [key: string]: string | number;
}

interface WaterLevelChartProps {
  data: DataPoint[];
  threshold: number;
}

export function WaterLevelChart({ data, threshold }: WaterLevelChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Water Levels Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 12 }}
                interval={Math.max(0, Math.floor(data.length / 10))}
              />
              <YAxis label={{ value: 'Level (m)', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              
              {/* Threshold line */}
              <Line
                type="monotone"
                dataKey={() => threshold}
                stroke="#ef4444"
                strokeDasharray="5 5"
                name="Threshold"
                dot={false}
                isAnimationActive={false}
              />
              
              {/* Region lines */}
              <Line
                type="monotone"
                dataKey="region_0"
                stroke="#06b6d4"
                name="Region 0"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="region_1"
                stroke="#8b5cf6"
                name="Region 1"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="region_2"
                stroke="#ec4899"
                name="Region 2"
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
