
import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart3, 
  Upload, 
  Database, 
  Sparkles,
  RefreshCcw,
  Clock,
  Phone,
  AlertTriangle,
  CheckCircle2,
  Sun,
  Moon,
  LayoutDashboard
} from 'lucide-react';
import KPICard from './components/KPICard';
import DistrictPieChart from './components/DistrictPieChart';
import DataView from './components/DataView';
import { GoogleGenAI } from "@google/genai";
import { DashboardStats, ReportData } from './types';
import * as XLSX from 'xlsx';

const INITIAL_DATA: ReportData[] = [
  ...Array(10).fill(null).map((_, i) => ({ id: `m-c-${i}`, district: 'المحمدية', status: 'منجز', source: 'صباح', time: '05:30' } as ReportData)),
  ...Array(5).fill(null).map((_, i) => ({ id: `m-u-${i}`, district: 'النهضة', status: 'غير منجز', source: 'صباح', time: '08:00' } as ReportData)),
  ...Array(12).fill(null).map((_, i) => ({ id: `e-c-${i}`, district: 'الروضة', status: 'منجز', source: 'مساء', time: '19:00' } as ReportData)),
  ...Array(8).fill(null).map((_, i) => ({ id: `e-u-${i}`, district: 'الفيصلية', status: 'غير منجز', source: 'مساء', time: '21:00' } as ReportData)),
];

const App: React.FC = () => {
  const [data, setData] = useState<ReportData[]>(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'data'>('dashboard');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Toggle Theme Logic
  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const shiftStats = useMemo(() => {
    const morning = data.filter(r => r.source === 'صباح');
    const evening = data.filter(r => r.source === 'مساء');

    const calculate = (reports: ReportData[]) => ({
      total: reports.length,
      completed: reports.filter(r => r.status === 'منجز').length,
      uncompleted: reports.filter(r => r.status === 'غير منجز').length,
      openReset: reports.filter(r => r.status === 'إعادة وضع مفتوح').length,
      districts: Object.entries(
        reports.filter(r => r.status === 'منجز').reduce((acc, r) => {
          acc[r.district] = (acc[r.district] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      ).map(([name, value]) => ({ name, value }))
    });

    return {
      morning: calculate(morning),
      evening: calculate(evening),
      totalDay: {
        all: data.length,
        completed: data.filter(r => r.status === 'منجز').length
      }
    };
  }, [data]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const jsonData = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      
      const formattedData: ReportData[] = (jsonData as any[]).map((row, idx) => ({
        id: `xls-${idx}-${Date.now()}`,
        district: row['الحي'] || row['Neighborhood'] || 'غير معروف',
        status: row['الحالة'] === 'منجز' ? 'منجز' : row['الحالة'] === 'غير منجز' ? 'غير منجز' : 'إعادة وضع مفتوح',
        source: row['الوردية'] === 'صباح' ? 'صباح' : 'مساء',
        time: row['الوقت'] || '00:00'
      }));

      setData(formattedData);
    };
    reader.readAsBinaryString(file);
  };

  const getAiSummary = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        بصفتك محلل بيانات، قم بتحليل أداء اليوم كاملاً (وردية الصباح 3ص-2م والمساء 3م-1ص):
        - الوردية الصباحية: إجمالي ${shiftStats.morning.total}، منجز ${shiftStats.morning.completed}، غير منجز ${shiftStats.morning.uncompleted}.
        - الوردية المسائية: إجمالي ${shiftStats.evening.total}، منجز ${shiftStats.evening.completed}، غير منجز ${shiftStats.evening.uncompleted}.
        - إجمالي اليوم: ${shiftStats.totalDay.all} بلاغ.
        
        يرجى تقديم مقارنة سريعة بين الورديتين، وتحديد أي وردية كانت أكثر كفاءة، مع نصائح لتحسين الإنتاجية العامة.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });

      setAiSummary(response.text || "تعذر التحليل حالياً.");
    } catch (error) {
      console.error(error);
      setAiSummary("خطأ في الاتصال بالذكاء الاصطناعي.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const themeClasses = isDarkMode 
    ? "bg-slate-950 text-slate-100" 
    : "bg-slate-50 text-slate-900";

  return (
    <div className={`min-h-screen transition-colors duration-500 ${themeClasses} flex flex-col`}>
      <header className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border-b px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-50 transition-colors`}>
        <div className="flex items-center gap-3">
          <div className={`${isDarkMode ? 'bg-indigo-500' : 'bg-slate-900'} p-2 rounded-lg shadow-lg transition-colors`}>
            <LayoutDashboard className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>داشبورد البلاغات الموحدة</h1>
            <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'} text-sm font-medium`}>الوردية الصباحية والمسائية</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme Toggle Button */}
          <button 
            onClick={toggleTheme}
            className={`p-2 rounded-full transition-all flex items-center gap-2 group relative ${isDarkMode ? 'bg-slate-800 text-yellow-400' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            title={isDarkMode ? "الوضع النهاري" : "الوضع الليلي"}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <div className={`h-6 w-[1px] ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'} mx-2 hidden md:block`}></div>

          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 font-bold ${activeTab === 'dashboard' ? (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white shadow-md') : (isDarkMode ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100')}`}
          >
            <BarChart3 size={18} />
            لوحة التحكم
          </button>
          <button 
            onClick={() => setActiveTab('data')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 font-bold ${activeTab === 'data' ? (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white shadow-md') : (isDarkMode ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100')}`}
          >
            <Database size={18} />
            البيانات
          </button>
          <div className={`h-6 w-[1px] ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'} mx-2 hidden md:block`}></div>
          <label className="cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-bold shadow-sm">
            <Upload size={18} />
            استيراد إكسيل
            <input type="file" className="hidden" accept=".xlsx, .xls, .csv" onChange={handleFileUpload} />
          </label>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-[1600px] mx-auto w-full">
        {activeTab === 'dashboard' ? (
          <div className="space-y-10 animate-in fade-in duration-700">
            
            {/* Morning Shift Section */}
            <section className="space-y-4">
              <div className={`flex items-center gap-2 pb-2 border-b ${isDarkMode ? 'border-orange-900/50' : 'border-orange-100'}`}>
                <div className={`p-1.5 rounded-md ${isDarkMode ? 'bg-orange-900/30 text-orange-400' : 'bg-orange-100 text-orange-600'}`}>
                  <Sun size={20} />
                </div>
                <h2 className={`text-lg font-bold ${isDarkMode ? 'text-orange-200' : 'text-slate-800'}`}>الوردية الصباحية (3 ص - 2 م)</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <KPICard title="البلاغات الواردة" value={shiftStats.morning.total} icon={<Clock />} color="blue" isDark={isDarkMode} />
                <KPICard title="بلاغات الوردية السابقة" value={0} icon={<Phone />} color="slate" isDark={isDarkMode} />
                <KPICard title="الغير منجزة" value={shiftStats.morning.uncompleted} icon={<AlertTriangle />} color="slate" isDark={isDarkMode} />
                <KPICard title="المنجزة" value={shiftStats.morning.completed} icon={<CheckCircle2 />} color="emerald" isDark={isDarkMode} />
                <KPICard title="إعادة وضع مفتوح" value={shiftStats.morning.openReset} icon={<AlertTriangle />} color="red" isDark={isDarkMode} />
              </div>
            </section>

            {/* Evening Shift Section */}
            <section className="space-y-4">
              <div className={`flex items-center gap-2 pb-2 border-b ${isDarkMode ? 'border-indigo-900/50' : 'border-indigo-100'}`}>
                <div className={`p-1.5 rounded-md ${isDarkMode ? 'bg-indigo-900/30 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                  <Moon size={20} />
                </div>
                <h2 className={`text-lg font-bold ${isDarkMode ? 'text-indigo-200' : 'text-slate-800'}`}>الوردية المسائية (3 م - 1 ص)</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <KPICard title="البلاغات الواردة" value={shiftStats.evening.total} icon={<Clock />} color="blue" isDark={isDarkMode} />
                <KPICard title="بلاغات الوردية السابقة" value={shiftStats.morning.uncompleted} icon={<Phone />} color="emerald" isDark={isDarkMode} />
                <KPICard title="الغير منجزة" value={shiftStats.evening.uncompleted} icon={<AlertTriangle />} color="slate" isDark={isDarkMode} />
                <KPICard title="المنجزة" value={shiftStats.evening.completed} icon={<CheckCircle2 />} color="orange" isDark={isDarkMode} />
                <KPICard title="إعادة وضع مفتوح" value={shiftStats.evening.openReset} icon={<AlertTriangle />} color="red" isDark={isDarkMode} />
              </div>
            </section>

            {/* Combined Visualization & AI Analysis */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 pt-6">
              <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} p-8 rounded-2xl shadow-sm border transition-colors xl:col-span-2`}>
                <h3 className={`text-lg font-bold mb-6 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                   مقارنة إنجاز الأحياء (صباح vs مساء)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <p className="text-center text-xs font-bold text-orange-500 mb-4 uppercase">الوردية الصباحية</p>
                    <DistrictPieChart data={shiftStats.morning.districts} isDark={isDarkMode} />
                  </div>
                  <div>
                    <p className="text-center text-xs font-bold text-indigo-500 mb-4 uppercase">الوردية المسائية</p>
                    <DistrictPieChart data={shiftStats.evening.districts} isDark={isDarkMode} />
                  </div>
                </div>
              </div>

              <div className={`${isDarkMode ? 'bg-indigo-950 border-indigo-900' : 'bg-slate-900 border-slate-800'} p-8 rounded-2xl shadow-xl flex flex-col text-white border transition-all`}>
                <div className="flex items-center gap-2 mb-6">
                  <Sparkles size={24} className="text-indigo-400 animate-pulse" />
                  <h3 className="text-xl font-bold">تحليل Gemini اليومي</h3>
                </div>
                
                <div className="flex-1 overflow-auto">
                  {isAnalyzing ? (
                    <div className="flex flex-col items-center justify-center h-full gap-4">
                      <RefreshCcw className="animate-spin text-indigo-400" size={40} />
                      <p className="text-indigo-300 font-medium animate-pulse">جاري التحليل الذكي للورديات...</p>
                    </div>
                  ) : aiSummary ? (
                    <div className="bg-white/5 p-5 rounded-xl backdrop-blur-sm text-slate-200 text-sm leading-relaxed whitespace-pre-wrap border border-white/10">
                      {aiSummary}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
                      <p className="text-slate-400 text-sm leading-relaxed">احصل على مقارنة ذكية بين أداء الفترة الصباحية (3ص-2م) والمسائية وتوصيات لتحسين الكفاءة.</p>
                      <button 
                        onClick={getAiSummary}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95"
                      >
                        بدء التحليل الشامل
                      </button>
                    </div>
                  )}
                </div>
                
                {aiSummary && !isAnalyzing && (
                  <button 
                    onClick={getAiSummary}
                    className="mt-6 py-2 px-4 rounded-lg bg-white/5 text-xs font-bold text-slate-400 hover:bg-white/10 flex items-center justify-center gap-2 transition-colors border border-white/5"
                  >
                    <RefreshCcw size={14} /> تحديث المقارنة
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <DataView data={data} setData={setData} isDark={isDarkMode} />
        )}
      </main>

      <footer className={`${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-white border-slate-200 text-slate-400'} border-t py-4 px-6 text-center text-xs font-bold transition-colors`}>
        &copy; {new Date().getFullYear()} نظام تقارير البلاغات الموحد • الإدارة العامة للمتابعة
      </footer>
    </div>
  );
};

export default App;
