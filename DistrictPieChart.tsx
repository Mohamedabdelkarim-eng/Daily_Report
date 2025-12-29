
import React from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Legend, 
  Tooltip 
} from 'recharts';

interface Props {
  data: { name: string; value: number }[];
  isDark?: boolean;
}

const COLORS = [
  '#3b82f6', '#f59e0b', '#10b981', '#a855f7', '#f97316', 
  '#06b6d4', '#64748b', '#ef4444', '#f43f5e', '#6366f1'
];

const DistrictPieChart: React.FC<Props> = ({ data, isDark }) => {
  if (data.length === 0) {
    return (
      <div className={`h-[400px] flex items-center justify-center ${isDark ? 'text-slate-600' : 'text-slate-400'} italic`}>
        لا توجد بيانات منجزة للعرض حالياً
      </div>
    );
  }

  const sortedData = [...data].sort((a, b) => b.value - a.value);

  return (
    <div className="h-[450px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={sortedData}
            cx="50%"
            cy="50%"
            labelLine={true}
            outerRadius={140}
            innerRadius={60}
            fill="#8884d8"
            dataKey="value"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            paddingAngle={5}
            stroke={isDark ? '#0f172a' : '#fff'}
            strokeWidth={2}
          >
            {sortedData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [`${value} بلاغ`, 'العدد']}
            contentStyle={{ 
              borderRadius: '12px', 
              border: 'none', 
              boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
              backgroundColor: isDark ? '#1e293b' : '#fff',
              color: isDark ? '#f1f5f9' : '#1e293b'
            }}
            itemStyle={{ color: isDark ? '#cbd5e1' : '#475569' }}
          />
          <Legend 
            layout="vertical" 
            align="right" 
            verticalAlign="middle"
            wrapperStyle={{ paddingLeft: '20px', fontSize: '12px', fontWeight: 'bold' }}
            formatter={(value) => <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DistrictPieChart;
