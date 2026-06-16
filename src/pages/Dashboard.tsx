import React from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { calculateFootprint, DEFAULT_CALCULATION_INPUT } from '@/data/emission-factors';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { ShieldAlert, Leaf, Trees, Flame, BarChart3, TrendingDown } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { currentResult, history } = useAppStore();

  // Seeded mock result if user hasn't filled the calculator yet
  const displayResult = currentResult || calculateFootprint(DEFAULT_CALCULATION_INPUT);
  const isMock = !currentResult;

  // Pie chart categories structure
  const pieData = [
    { name: 'Transportation', value: displayResult.transport.total, color: '#10b981' },
    { name: 'Home Energy', value: displayResult.electricity.total, color: '#f59e0b' },
    { name: 'Food & Dining', value: displayResult.food.total, color: '#3b82f6' },
    { name: 'Waste Disposal', value: displayResult.waste.total, color: '#ef4444' },
  ];

  // Seeded trend data over the last 5 calculations or static values
  const getTrendData = () => {
    if (history.length > 1) {
      return [...history]
        .reverse()
        .map((entry, idx) => ({
          name: `Entry ${idx + 1}`,
          emissions: entry.result.grandTotalMonthlyKg,
        }));
    }

    // Default static trend
    return [
      { name: 'Jan', emissions: displayResult.grandTotalMonthlyKg * 1.25 },
      { name: 'Feb', emissions: displayResult.grandTotalMonthlyKg * 1.15 },
      { name: 'Mar', emissions: displayResult.grandTotalMonthlyKg * 1.10 },
      { name: 'Apr', emissions: displayResult.grandTotalMonthlyKg * 1.05 },
      { name: 'May', emissions: displayResult.grandTotalMonthlyKg },
    ];
  };

  const trendData = getTrendData();

  // Benchmarking user vs global vs sustainable limit
  const benchmarkData = [
    {
      name: 'Monthly Carbon Footprint',
      User: displayResult.grandTotalMonthlyKg,
      GlobalAverage: 400, // 4.8t / 12 = 400kg
      SustainableLimit: 166, // 2t / 12 = 166.7kg
    },
  ];

  // Calculations for eco-equivalents
  const treesRequired = Math.round(displayResult.grandTotalMonthlyKg * 12 / 22); // Tree absorbs ~22kg CO2/year

  // Primary emission category helper
  const getPrimaryCategory = () => {
    let maxName = 'Transportation';
    let maxVal = displayResult.transport.total;
    
    if (displayResult.electricity.total > maxVal) {
      maxVal = displayResult.electricity.total;
      maxName = 'Home Energy';
    }
    if (displayResult.food.total > maxVal) {
      maxVal = displayResult.food.total;
      maxName = 'Food & Dining';
    }
    if (displayResult.waste.total > maxVal) {
      maxName = 'Waste Disposal';
    }
    return maxName;
  };

  return (
    <div className="space-y-8 py-2 relative">
      {/* Floating background graphics */}
      <div className="absolute left-[10%] top-[10%] w-[300px] h-[300px] rounded-full bg-primary/5 blur-3xl pointer-events-none float-anim" />
      <div className="absolute right-[5%] bottom-[10%] w-[250px] h-[250px] rounded-full bg-emerald-500/5 blur-3xl pointer-events-none float-anim" style={{ animationDelay: '-4s' }} />

      <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
        <div className="space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">
            📊 Carbon Analytics
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter leading-[0.9] font-heading text-heading">
            SMART CARBON <br />
            <span className="text-stroke-dark">DASHBOARD.</span>
          </h1>
          <p className="text-xs text-muted-foreground font-medium">Detailed metrics of your greenhouse gas emissions</p>
        </div>

        <Link
          to="/calculator"
          className="sohub-pill-btn text-white group py-1.5 pr-1.5 pl-6"
        >
          <span className="font-bold text-xs uppercase tracking-wider">Recalculate Footprint</span>
          <span className="sohub-pill-btn-icon text-white bg-white/20">
            <BarChart3 size={16} />
          </span>
        </Link>
      </div>

      {isMock && (
        <div className="bg-yellow-500/5 border border-yellow-500/20 text-yellow-600 rounded-3xl p-5 flex gap-4 items-start text-xs relative z-10 shadow-sm">
          <ShieldAlert size={22} className="flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider">Showing seeded benchmark data</p>
            <p className="text-muted-foreground leading-relaxed">
              You haven't completed a carbon footprint calculation yet. Taking the calculator will populate this dashboard with your actual results.
            </p>
          </div>
        </div>
      )}

      {/* Grid: Key Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        <div className="glass-panel glass-panel-hover rounded-[2rem] p-4 sm:p-6 border border-border space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none" />
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Monthly Total</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-heading font-heading">{displayResult.grandTotalMonthlyKg}</span>
            <span className="text-xs text-muted-foreground font-semibold">kg CO₂e</span>
          </div>
          <span className="text-xs text-emerald-600 flex items-center gap-1 font-semibold">
            <TrendingDown size={14} /> -8% vs last month
          </span>
        </div>

        <div className="glass-panel glass-panel-hover rounded-[2rem] p-4 sm:p-6 border border-border space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Yearly Projection</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-heading font-heading">{displayResult.grandTotalYearlyTonnes}</span>
            <span className="text-xs text-muted-foreground font-semibold">tonnes CO₂e</span>
          </div>
          <span className="text-xs text-muted-foreground font-medium block">Estimated lifecycle sum</span>
        </div>

        <div className="glass-panel glass-panel-hover rounded-[2rem] p-4 sm:p-6 border border-border space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full blur-xl pointer-events-none" />
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Primary Source</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-heading font-heading truncate max-w-full">{getPrimaryCategory()}</span>
          </div>
          <span className="text-xs text-orange-600 flex items-center gap-1 font-semibold">
            <Flame size={14} /> Contributes most
          </span>
        </div>

        <div className="glass-panel glass-panel-hover rounded-[2rem] p-4 sm:p-6 border border-border space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-full blur-xl pointer-events-none" />
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Eco-Equivalents</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-heading font-heading">{treesRequired}</span>
            <span className="text-xs text-muted-foreground font-semibold">Trees</span>
          </div>
          <span className="text-xs text-primary flex items-center gap-1 font-semibold">
            <Trees size={14} fill="currentColor" /> Required to offset
          </span>
        </div>
      </div>

      {/* Grid: Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative z-10">
        {/* Category Breakdown (Donut) */}
        <div className="glass-panel rounded-[2rem] p-4 sm:p-6 md:p-8 border border-border space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Distribution</span>
            <h2 className="text-lg font-bold font-heading text-heading">Emission Category Breakdown</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '1rem', color: 'var(--heading)' }}
                  itemStyle={{ color: 'var(--heading)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs font-semibold text-muted-foreground pt-2 border-t border-border">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate text-text">{item.name} ({item.value} kg)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Trend Area Chart */}
        <div className="glass-panel rounded-[2rem] p-4 sm:p-6 md:p-8 border border-border space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Timeline</span>
            <h2 className="text-lg font-bold font-heading text-heading">Carbon Footprint Trend</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorEmissions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7ED957" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#7ED957" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '1rem', color: 'var(--heading)' }}
                  itemStyle={{ color: 'var(--heading)' }}
                />
                <Area type="monotone" dataKey="emissions" stroke="#7ED957" strokeWidth={2} fillOpacity={1} fill="url(#colorEmissions)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-muted-foreground text-center border-t border-border pt-4">
            Progression of total estimated carbon emissions across successive evaluations.
          </p>
        </div>
      </div>

      {/* Grid: Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 relative z-10">
        {/* Benchmarking Bar Chart */}
        <div className="glass-panel rounded-[2rem] p-4 sm:p-6 md:p-8 border border-border space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Comparisons</span>
            <h2 className="text-lg font-bold font-heading text-heading">How You Compare (Benchmarking)</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={benchmarkData} barGap={12}>
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '1rem', color: 'var(--heading)' }}
                  itemStyle={{ color: 'var(--heading)' }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 9, fontWeight: 600, color: 'var(--heading)' }} />
                <Bar dataKey="User" fill="#7ED957" name="Your Carbon Footprint" radius={[6, 6, 0, 0]} />
                <Bar dataKey="GlobalAverage" fill="#f59e0b" name="Global Average Limit" radius={[6, 6, 0, 0]} />
                <Bar dataKey="SustainableLimit" fill="#3b82f6" name="Sustainable Target (IPCC)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-3.5 bg-primary/10 border border-primary/20 rounded-2xl p-4 text-xs text-heading font-semibold shadow-sm">
            <Leaf size={18} fill="currentColor" className="flex-shrink-0 text-primary animate-pulse" />
            <span>
              Your footprint is {Math.round(displayResult.grandTotalMonthlyKg / 166.7 * 100)}% of the sustainable climate target limit (166.7 kg/month per capita). Try setting goals to lower it.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
