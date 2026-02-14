import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { TrafficData } from '../../types/routeros';

interface TrafficChartProps {
  data: TrafficData[];
  isLoading: boolean;
}

interface ChartDataPoint {
  timestamp: string;
  [key: string]: string | number;
}

export function TrafficChart({ data, isLoading }: TrafficChartProps) {
  const [history, setHistory] = useState<ChartDataPoint[]>([]);

  useEffect(() => {
    if (data && data.length > 0) {
      const newPoint: ChartDataPoint = {
        timestamp: new Date().toLocaleTimeString(),
      };

      data.forEach((iface) => {
        newPoint[`${iface.name}_rx`] = iface['rx-bits-per-second'] / 1000000;
        newPoint[`${iface.name}_tx`] = iface['tx-bits-per-second'] / 1000000;
      });

      setHistory((prev) => {
        const updated = [...prev, newPoint];
        return updated.slice(-20);
      });
    }
  }, [data]);

  if (isLoading && history.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
    );
  }

  const interfaces = data.map((d) => d.name);
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Real-time Traffic (Mbps)
        </h2>
        <div className="flex items-center space-x-4 text-sm">
          {interfaces.slice(0, 3).map((iface, idx) => (
            <div key={iface} className="flex items-center">
              <span
                className="w-3 h-3 rounded-full mr-1"
                style={{ backgroundColor: colors[idx % colors.length] }}
              ></span>
              <span className="text-gray-600 dark:text-gray-400">{iface}</span>
            </div>
          ))}
        </div>
      </div>

      {history.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-500 dark:text-gray-400">
          Waiting for traffic data...
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={256}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
            <XAxis
              dataKey="timestamp"
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              stroke="#4B5563"
            />
            <YAxis
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              stroke="#4B5563"
              label={{ value: 'Mbps', angle: -90, position: 'insideLeft', fill: '#9CA3AF' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: 'none',
                borderRadius: '8px',
                color: '#F3F4F6',
              }}
              formatter={(value) => [`${(value as number).toFixed(2)} Mbps`]}
            />
            {interfaces.slice(0, 3).map((iface, idx) => (
              <Line
                key={`${iface}_rx`}
                type="monotone"
                dataKey={`${iface}_rx`}
                stroke={colors[idx % colors.length]}
                strokeWidth={2}
                dot={false}
                name={`${iface} ↓`}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
