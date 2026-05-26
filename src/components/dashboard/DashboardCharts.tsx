'use client';

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { trendData, departmentStats } from '@/lib/seed-data';

const COLORS = {
  primary: '#1d4ed8',
  success: '#16a34a',
  warning: '#ca8a04',
  danger: '#dc2626',
  info: '#0891b2',
  gray: '#6b7280',
};

const RISK_COLORS = ['#16a34a', '#ca8a04', '#f97316', '#dc2626'];

export function TrendChart() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">Monthly Trends</h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={trendData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#9ca3af" />
          <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="resolutions"
            stroke={COLORS.primary}
            strokeWidth={2}
            dot={{ fill: COLORS.primary, strokeWidth: 2 }}
            name="Resolutions"
          />
          <Line
            type="monotone"
            dataKey="issues"
            stroke={COLORS.warning}
            strokeWidth={2}
            dot={{ fill: COLORS.warning, strokeWidth: 2 }}
            name="Issues"
          />
          <Line
            type="monotone"
            dataKey="contracts"
            stroke={COLORS.success}
            strokeWidth={2}
            dot={{ fill: COLORS.success, strokeWidth: 2 }}
            name="Contracts"
          />
          <Line
            type="monotone"
            dataKey="audits"
            stroke={COLORS.danger}
            strokeWidth={2}
            dot={{ fill: COLORS.danger, strokeWidth: 2 }}
            name="Audit Findings"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DepartmentChart() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">Status by Department</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={departmentStats} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis type="number" tick={{ fontSize: 11 }} stroke="#9ca3af" />
          <YAxis
            dataKey="department"
            type="category"
            tick={{ fontSize: 10 }}
            stroke="#9ca3af"
            width={100}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="open" stackId="a" fill={COLORS.primary} name="Open" />
          <Bar dataKey="in_progress" stackId="a" fill={COLORS.info} name="In Progress" />
          <Bar dataKey="completed" stackId="a" fill={COLORS.success} name="Completed" />
          <Bar dataKey="overdue" stackId="a" fill={COLORS.danger} name="Overdue" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface RiskHeatmapProps {
  data?: { category: string; low: number; moderate: number; high: number; critical: number }[];
}

export function RiskHeatmap({ data }: RiskHeatmapProps) {
  const defaultData = [
    { category: 'Contracts', low: 45, moderate: 25, high: 8, critical: 2 },
    { category: 'Procurement', low: 30, moderate: 15, high: 5, critical: 3 },
    { category: 'Compliance', low: 50, moderate: 20, high: 6, critical: 1 },
    { category: 'Audit', low: 35, moderate: 18, high: 4, critical: 2 },
  ];

  const heatmapData = data || defaultData;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">Risk Heatmap</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2 text-gray-600 font-medium">Category</th>
              <th className="text-center py-2 text-green-600 font-medium">Low</th>
              <th className="text-center py-2 text-yellow-600 font-medium">Moderate</th>
              <th className="text-center py-2 text-orange-600 font-medium">High</th>
              <th className="text-center py-2 text-red-600 font-medium">Critical</th>
            </tr>
          </thead>
          <tbody>
            {heatmapData.map((row) => (
              <tr key={row.category} className="border-b last:border-0">
                <td className="py-3 font-medium text-gray-700">{row.category}</td>
                <td className="py-3">
                  <div className="flex justify-center">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-md font-medium">
                      {row.low}
                    </span>
                  </div>
                </td>
                <td className="py-3">
                  <div className="flex justify-center">
                    <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-md font-medium">
                      {row.moderate}
                    </span>
                  </div>
                </td>
                <td className="py-3">
                  <div className="flex justify-center">
                    <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-md font-medium">
                      {row.high}
                    </span>
                  </div>
                </td>
                <td className="py-3">
                  <div className="flex justify-center">
                    <span className="bg-red-100 text-red-700 px-3 py-1 rounded-md font-medium">
                      {row.critical}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StatusPieChart() {
  const data = [
    { name: 'Completed', value: 45, color: COLORS.success },
    { name: 'In Progress', value: 30, color: COLORS.primary },
    { name: 'Open', value: 15, color: COLORS.info },
    { name: 'Overdue', value: 10, color: COLORS.danger },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">Resolution Status</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
            label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
