'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DataPoint {
  time: string;
  [key: string]: string | number;
}

interface RiskChartProps {
  data: DataPoint[];
}

export function RiskChart({ data }: RiskChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Rain Rate Over Time</CardTitle>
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
              <YAxis label={{ value: 'Rain (mm/h)', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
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
