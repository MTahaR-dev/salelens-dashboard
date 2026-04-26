import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  ShoppingBag, 
  DollarSign, 
  LayoutDashboard, 
  BarChart3, 
  Settings, 
  Bell,
  Search,
  Download,
  Filter,
  Calendar,
  LogOut,
  Database,
  PieChart,
  LineChart as LineChartIcon
} from 'lucide-react';
import { useDashboardData } from './hooks/useDashboardData';
import { StatCard, SectionHeader, CardContainer } from './components/DashboardComponents';
import { TrendLineChart, BarDistributionChart, PieDistributionChart } from './components/Charts';
import { UniversalDataTable } from './components/DataTable';
import { DataInput } from './components/DataInput';
import { formatValue } from './lib/utils';
import { DataRow } from './types';

type ActiveView = 'intelligence' | 'analytics' | 'explorer' | 'meta';

export default function App() {
  const [dataset, setDataset] = useState<DataRow[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [activeView, setActiveView] = useState<ActiveView>('intelligence');
  
  const { 
    metadata, 
    kpis, 
    getAggregationByDate, 
    getDistribution,
    recentRows 
  } = useDashboardData(dataset);

  const [selectedNumeric, setSelectedNumeric] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  // Sync selections with detected metadata
  useEffect(() => {
    if (metadata.numericColumns.length > 0 && !selectedNumeric) setSelectedNumeric(metadata.numericColumns[0]);
    if (metadata.dateColumns.length > 0 && !selectedDate) setSelectedDate(metadata.dateColumns[0]);
    if (metadata.categoryColumns.length > 0 && !selectedCategory) setSelectedCategory(metadata.categoryColumns[0]);
  }, [metadata, selectedNumeric, selectedDate, selectedCategory]);

  if (dataset.length === 0) {
    return <DataInput onDataLoaded={(data, name) => { setDataset(data); setFileName(name || 'dataset'); setSelectedNumeric(''); setSelectedDate(''); setSelectedCategory(''); }} />;
  }

  const renderContent = () => {
    switch (activeView) {
      case 'intelligence':
        const primaryNumeric = selectedNumeric || metadata.numericColumns[0];
        const primaryDate = selectedDate || metadata.dateColumns[0];
        const primaryCategory = selectedCategory || metadata.categoryColumns[0];
        
        const numericLabel = metadata.columns.find(c => c.key === primaryNumeric)?.label || 'Metric';

        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* KPI Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {kpis.slice(0, 4).map((kpi, idx) => (
                <StatCard 
                  key={kpi.label}
                  title={metadata.columns.find(c => c.key === kpi.label)?.label || kpi.label} 
                  value={formatValue(kpi.sum, /revenue|profit|price|cost|amount/i.test(kpi.label))} 
                  icon={idx % 2 === 0 ? DollarSign : TrendingUp}
                  trend={{ value: 8.5, isPositive: true }}
                  description={`Avg: ${formatValue(kpi.avg, /revenue|profit|price|cost|amount/i.test(kpi.label))}`}
                  className={idx === 1 ? "bg-indigo-600 border-indigo-500" : idx === 0 ? "bg-white border-slate-200 shadow-xl shadow-white/10" : ""}
                  titleClassName={idx === 0 ? "text-slate-500" : ""}
                  valueClassName={idx === 0 ? "text-slate-900 font-bold" : ""}
                  descriptionClassName={idx === 0 ? "text-slate-400" : ""}
                  iconClassName={idx === 0 ? "text-indigo-600" : ""}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {primaryNumeric && (
                <CardContainer className="lg:col-span-2 min-h-[400px]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <SectionHeader title={`${numericLabel} ${primaryDate ? "Timeline" : "Distribution"}`} subtitle={primaryDate ? `Aggregated over ${primaryDate}` : "Value overview"} />
                    <div className="flex items-center gap-2">
                       <select 
                        value={selectedNumeric} 
                        onChange={(e) => setSelectedNumeric(e.target.value)}
                        className="bg-slate-800/50 border border-slate-700 text-[10px] font-bold text-slate-300 rounded-lg px-2 py-1 outline-none"
                       >
                         {metadata.numericColumns.map(col => <option key={col} value={col}>{col}</option>)}
                       </select>
                       <select 
                        value={selectedDate} 
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="bg-slate-800/50 border border-slate-700 text-[10px] font-bold text-slate-300 rounded-lg px-2 py-1 outline-none"
                       >
                         {metadata.dateColumns.map(col => <option key={col} value={col}>{col}</option>)}
                       </select>
                    </div>
                  </div>
                  <div className="h-[300px]">
                    {primaryDate ? <TrendLineChart data={getAggregationByDate(primaryDate, primaryNumeric)} /> : <BarDistributionChart data={kpis.map(k => ({ name: metadata.columns.find(c => c.key === k.label)?.label || k.label, value: k.sum }))} />}
                  </div>
                </CardContainer>
              )}

              {primaryCategory && (
                <CardContainer>
                  <div className="flex flex-col gap-2 mb-6">
                    <SectionHeader title="Volume Distribution" subtitle="Segmented impact analysis" />
                    <select 
                      value={selectedCategory} 
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="bg-slate-800/50 border border-slate-700 text-[10px] font-bold text-slate-300 rounded-lg px-2 py-1 outline-none w-full"
                    >
                      {metadata.categoryColumns.map(col => <option key={col} value={col}>{col}</option>)}
                    </select>
                  </div>
                  <PieDistributionChart data={getDistribution(primaryCategory, primaryNumeric).slice(0, 5)} />
                </CardContainer>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-6">
               <CardContainer className="lg:col-span-1 flex flex-col items-center justify-center">
                 <div className="text-center">
                    <p className="text-4xl font-bold text-white mb-2">{metadata.rowCount.toLocaleString()}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Active Data Segments</p>
                 </div>
               </CardContainer>

               <CardContainer className="lg:col-span-3">
                 <div className="flex justify-between items-center mb-6">
                   <SectionHeader title="Performance Ranking" subtitle={`Top contributors by ${primaryCategory}`} />
                 </div>
                 {primaryCategory && (
                   <BarDistributionChart data={getDistribution(primaryCategory, primaryNumeric).slice(0, 10)} />
                 )}
               </CardContainer>
            </div>
          </div>
        );
      case 'analytics':
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {metadata.categoryColumns.slice(0, 4).map(cat => (
                <CardContainer key={cat} className="min-h-[350px]">
                  <SectionHeader title={`${metadata.columns.find(c => c.key === cat)?.label} Cluster`} subtitle={`Breakdown by ${selectedNumeric || 'count'}`} />
                  <div className="mt-4">
                    <BarDistributionChart data={getDistribution(cat, selectedNumeric).slice(0, 10)} />
                  </div>
                </CardContainer>
              ))}
            </div>
          </div>
        );
      case 'explorer':
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <CardContainer>
              <div className="flex items-center justify-between mb-8">
                <SectionHeader title="System Ledger" subtitle={`Full visibility into ${metadata.rowCount} data points`} />
                <div className="flex gap-2">
                  <div className="hidden sm:flex items-center gap-2 mr-4 bg-slate-800/30 px-3 py-1 rounded-xl border border-slate-800">
                    <Database className="w-3 h-3 text-indigo-400" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{metadata.columns.length} Fields</span>
                  </div>
                  <button className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"><Filter className="w-4 h-4" /></button>
                  <button className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"><Download className="w-4 h-4" /></button>
                </div>
              </div>
              <UniversalDataTable data={dataset} columns={metadata.columns} highlightMetric={selectedNumeric} />
            </CardContainer>
          </div>
        );
      case 'meta':
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <CardContainer>
              <SectionHeader title="Schema Definition" subtitle="Detected column types and constraints" />
              <div className="mt-6 space-y-4">
                {metadata.columns.map(col => (
                  <div key={col.key} className="flex items-center justify-between p-4 bg-slate-800/30 rounded-2xl border border-slate-700">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-indigo-400">
                        {col.type.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white font-bold">{col.label}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{col.key}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-mono text-slate-400 capitalize">{col.type}</p>
                      <p className="text-[10px] text-slate-500">{col.uniqueValues} Unique Values</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContainer>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-bento-bg text-slate-200 font-sans">
      {/* Sidebar - Desktop Only with Bento style */}
      <aside className="fixed left-0 top-0 h-full w-20 xl:w-64 bg-bento-bg border-r border-slate-800 hidden lg:flex flex-col z-20 transition-all duration-300">
        <div className="p-6 h-20 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)] border border-indigo-400/50">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-xl tracking-tighter text-white hidden xl:block">DATALENS<span className="text-indigo-500 italic">.PRO</span></h1>
        </div>
        
        <nav className="flex-1 px-4 mt-4 flex flex-col gap-2">
          <button 
            onClick={() => setActiveView('intelligence')}
            className={`flex items-center gap-3 p-3 rounded-2xl font-bold text-sm transition-all border ${
              activeView === 'intelligence' 
                ? 'bg-indigo-600/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.05)]' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40 border-transparent'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="hidden xl:block">Intelligence</span>
          </button>
          <button 
            onClick={() => setActiveView('analytics')}
            className={`flex items-center gap-3 p-3 rounded-2xl font-bold text-sm transition-all border ${
              activeView === 'analytics' 
                ? 'bg-indigo-600/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.05)]' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40 border-transparent'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="hidden xl:block">Advanced Insights</span>
          </button>
          <button 
            onClick={() => setActiveView('explorer')}
            className={`flex items-center gap-3 p-3 rounded-2xl font-bold text-sm transition-all border ${
              activeView === 'explorer' 
                ? 'bg-indigo-600/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.05)]' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40 border-transparent'
            }`}
          >
            <Database className="w-5 h-5" />
            <span className="hidden xl:block">Data Explorer</span>
          </button>
          <button 
            onClick={() => setActiveView('meta')}
            className={`flex items-center gap-3 p-3 rounded-2xl font-bold text-sm transition-all border ${
              activeView === 'meta' 
                ? 'bg-indigo-600/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.05)]' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40 border-transparent'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="hidden xl:block">Meta Schema</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800/50 mb-4">
          <div className="bg-slate-800/30 p-4 rounded-3xl border border-slate-800 hidden xl:block">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Storage Usage</p>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-indigo-500 w-[62%]"></div>
            </div>
            <p className="text-[10px] text-indigo-400 font-bold">62% OF 10GB USED</p>
          </div>
          <button 
            onClick={() => {
              setDataset([]);
              setSelectedNumeric('');
              setSelectedDate('');
              setSelectedCategory('');
            }}
            className="flex items-center gap-3 p-4 bg-rose-600/10 text-rose-500 hover:text-white hover:bg-rose-600 rounded-2xl font-bold text-sm w-full transition-all mt-4 border border-rose-500/20 shadow-lg shadow-rose-500/5 group"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="hidden xl:block">Eject Dataset</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:pl-20 xl:pl-64 min-h-screen">
        {/* Header */}
        <header className="h-20 bg-bento-bg/80 backdrop-blur-xl sticky top-0 z-10 px-8 flex items-center justify-between">
          <div className="flex-1">
            <h2 className="text-white font-bold text-sm uppercase tracking-[0.3em]">
              {activeView === 'intelligence' && 'Global Analytics'}
              {activeView === 'analytics' && 'Insight Clusters'}
              {activeView === 'explorer' && 'Full Ledger'}
              {activeView === 'meta' && 'Schema Meta'}
            </h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">{fileName && <>{fileName} • </>}{metadata.rowCount} Rows • {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
          </div>

          <div className="flex items-center gap-6">
            <div className="bg-slate-800/50 px-4 py-2 rounded-full border border-slate-800 text-[10px] font-bold text-slate-400 flex items-center gap-2 hidden sm:flex tracking-widest">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]"></span>
              NODES ACTIVE
            </div>
            
            <button className="p-2 text-slate-400 hover:text-white transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-[0_0_8px_#6366f1]"></span>
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 border border-indigo-400/50 flex items-center justify-center font-bold text-white shadow-lg overflow-hidden">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User Avatar" />
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="p-8 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
