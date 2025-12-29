
import React from 'react';

interface KPICardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: 'emerald' | 'blue' | 'slate' | 'orange' | 'red';
  isDark?: boolean;
}

const KPICard: React.FC<KPICardProps> = ({ title, value, icon, color, isDark }) => {
  const colorMap = {
    emerald: {
      bg: isDark ? 'bg-emerald-900/20' : 'bg-emerald-50',
      iconBg: isDark ? 'bg-emerald-900/40' : 'bg-emerald-100',
      iconText: 'text-emerald-500',
      border: isDark ? 'border-emerald-800/50' : 'border-emerald-100',
      text: isDark ? 'text-emerald-400' : 'text-emerald-700'
    },
    blue: {
      bg: isDark ? 'bg-blue-900/20' : 'bg-blue-50',
      iconBg: isDark ? 'bg-blue-900/40' : 'bg-blue-100',
      iconText: 'text-blue-500',
      border: isDark ? 'border-blue-800/50' : 'border-blue-100',
      text: isDark ? 'text-blue-400' : 'text-blue-700'
    },
    slate: {
      bg: isDark ? 'bg-slate-800/40' : 'bg-slate-50',
      iconBg: isDark ? 'bg-slate-700/40' : 'bg-slate-200',
      iconText: isDark ? 'text-slate-400' : 'text-slate-600',
      border: isDark ? 'border-slate-700/50' : 'border-slate-200',
      text: isDark ? 'text-slate-300' : 'text-slate-700'
    },
    orange: {
      bg: isDark ? 'bg-orange-900/20' : 'bg-orange-50',
      iconBg: isDark ? 'bg-orange-900/40' : 'bg-orange-100',
      iconText: 'text-orange-500',
      border: isDark ? 'border-orange-800/50' : 'border-orange-100',
      text: isDark ? 'text-orange-400' : 'text-orange-700'
    },
    red: {
      bg: isDark ? 'bg-red-900/20' : 'bg-red-50',
      iconBg: isDark ? 'bg-red-900/40' : 'bg-red-100',
      iconText: 'text-red-500',
      border: isDark ? 'border-red-800/50' : 'border-red-100',
      text: isDark ? 'text-red-400' : 'text-red-700'
    }
  };

  const theme = colorMap[color];

  return (
    <div className={`${isDark ? 'bg-slate-900/60' : 'bg-white'} border-2 ${theme.border} rounded-2xl p-5 flex flex-col h-full min-h-[140px] transition-all hover:shadow-lg group relative overflow-hidden`}>
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className={`p-2.5 ${theme.iconBg} ${theme.iconText} rounded-xl transition-colors`}>
          {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 22 }) : icon}
        </div>
      </div>
      
      <div className="relative z-10">
        <h4 className={`text-[10px] font-bold ${isDark ? 'text-slate-500' : 'text-slate-400'} mb-1 uppercase tracking-widest`}>
          {title}
        </h4>
        <div className="flex items-baseline gap-1.5">
          <span className={`text-3xl font-black tracking-tight ${theme.text}`}>{value}</span>
          <span className={`text-[10px] font-bold ${isDark ? 'text-slate-600' : 'text-slate-300'}`}>بلاغ</span>
        </div>
      </div>

      {/* Subtle Background Decoration */}
      <div className={`absolute -right-2 -bottom-2 opacity-[0.03] ${theme.iconText} transition-transform group-hover:scale-110`}>
        {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 100 }) : null}
      </div>
    </div>
  );
};

export default KPICard;
