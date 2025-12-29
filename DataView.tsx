
import React, { useState } from 'react';
import { ReportData } from '../types';
import { Trash2, Plus, Search, Filter } from 'lucide-react';

interface Props {
  data: ReportData[];
  setData: React.Dispatch<React.SetStateAction<ReportData[]>>;
  isDark?: boolean;
}

const DISTRICTS = [
  'المحمدية', 'السليمانية', 'الربوة', 'التلال', 'العزيزية', 
  'المصيف', 'البلدية', 'الواحة', 'الخالدية', 'أبو موسى', 
  'الفيحاء', 'النهضة', 'الروضة', 'القيصومة', 'الفيصلية', 'الباطن'
];

const DataView: React.FC<Props> = ({ data, setData, isDark }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [newRow, setNewRow] = useState<Partial<ReportData>>({
    district: DISTRICTS[0],
    status: 'منجز',
    source: 'صباح',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  });

  const filteredData = data.filter(item => {
    const matchesSearch = 
      item.district.includes(searchTerm) || 
      item.status.includes(searchTerm) ||
      item.id.includes(searchTerm);
    
    const matchesDistrict = districtFilter === 'all' || item.district === districtFilter;
    
    return matchesSearch && matchesDistrict;
  });

  const deleteRow = (id: string) => {
    setData(prev => prev.filter(item => item.id !== id));
  };

  const addRow = () => {
    if (newRow.district) {
      setData(prev => [{
        id: `custom-${Date.now()}`,
        district: newRow.district!,
        status: newRow.status as any || 'منجز',
        source: newRow.source as any || 'صباح',
        time: newRow.time || '00:00'
      }, ...prev]);
      setIsAdding(false);
    }
  };

  const bgClasses = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const textClasses = isDark ? 'text-slate-100' : 'text-slate-800';
  const subTextClasses = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className={`${bgClasses} rounded-2xl shadow-sm border overflow-hidden transition-colors`}>
      <div className={`p-6 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'} flex flex-col lg:flex-row justify-between items-center gap-4`}>
        <h2 className={`text-lg font-bold ${textClasses}`}>إدارة سجلات البلاغات</h2>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث في البيانات..." 
              className={`w-full pr-10 pl-4 py-2 border ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'} rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* District Filter */}
          <div className="relative w-full sm:w-48">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select
              className={`w-full pr-10 pl-4 py-2 border appearance-none ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'} rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer text-sm font-semibold`}
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
            >
              <option value="all">كل الأحياء</option>
              {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all w-full sm:w-auto justify-center font-bold"
          >
            <Plus size={18} />
            إضافة سجل
          </button>
        </div>
      </div>

      {isAdding && (
        <div className={`p-6 ${isDark ? 'bg-slate-800/50' : 'bg-slate-50'} border-b ${isDark ? 'border-slate-800' : 'border-slate-200'} animate-in slide-in-from-top duration-300`}>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className={`block text-xs font-semibold ${subTextClasses} mb-1`}>الحي</label>
              <select 
                className={`w-full p-2 border ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'} rounded`}
                value={newRow.district}
                onChange={e => setNewRow({...newRow, district: e.target.value})}
              >
                {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className={`block text-xs font-semibold ${subTextClasses} mb-1`}>الحالة</label>
              <select 
                className={`w-full p-2 border ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'} rounded`}
                value={newRow.status}
                onChange={e => setNewRow({...newRow, status: e.target.value as any})}
              >
                <option value="منجز">منجز</option>
                <option value="غير منجز">غير منجز</option>
                <option value="إعادة وضع مفتوح">إعادة وضع مفتوح</option>
              </select>
            </div>
            <div>
              <label className={`block text-xs font-semibold ${subTextClasses} mb-1`}>الوردية</label>
              <select 
                className={`w-full p-2 border ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'} rounded`}
                value={newRow.source}
                onChange={e => setNewRow({...newRow, source: e.target.value as any})}
              >
                <option value="صباح">صباح (3ص - 2م)</option>
                <option value="مساء">مساء (3م - 1ص)</option>
              </select>
            </div>
            <div>
              <label className={`block text-xs font-semibold ${subTextClasses} mb-1`}>الوقت</label>
              <input 
                type="time" 
                className={`w-full p-2 border ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'} rounded`}
                value={newRow.time}
                onChange={e => setNewRow({...newRow, time: e.target.value})}
              />
            </div>
            <div className="flex items-end">
              <button 
                onClick={addRow}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded font-bold transition-all shadow-md"
              >
                حفظ السجل
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className={`${isDark ? 'bg-slate-800/50' : 'bg-slate-50'} border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">#</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">الحي</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">الحالة</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">الوردية</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">الوقت</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">إجراءات</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
            {filteredData.map((row, idx) => (
              <tr key={row.id} className={`${isDark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'} transition-colors`}>
                <td className="px-6 py-4 text-sm text-slate-500 font-mono">{idx + 1}</td>
                <td className={`px-6 py-4 text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{row.district}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    row.status === 'منجز' ? (isDark ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-800' : 'bg-emerald-100 text-emerald-700') : 
                    row.status === 'غير منجز' ? (isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600') : 
                    (isDark ? 'bg-red-900/40 text-red-400 border border-red-800' : 'bg-red-100 text-red-700')
                  }`}>
                    {row.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className={`inline-flex items-center gap-1 font-medium ${row.source === 'صباح' ? 'text-orange-500' : 'text-indigo-500'}`}>
                    {row.source === 'صباح' ? '☀️ صباحية' : '🌙 مسائية'}
                  </span>
                </td>
                <td className={`px-6 py-4 text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{row.time}</td>
                <td className="px-6 py-4 text-sm">
                  <button 
                    onClick={() => deleteRow(row.id)}
                    className="text-slate-500 hover:text-red-500 transition-colors p-1"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {filteredData.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500 italic">
                  لا توجد نتائج مطابقة لعملية البحث
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className={`${isDark ? 'bg-slate-800/50' : 'bg-slate-50'} px-6 py-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'} text-sm ${subTextClasses} font-medium`}>
        عرض {filteredData.length} سجل من إجمالي {data.length}
      </div>
    </div>
  );
};

export default DataView;
