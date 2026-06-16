import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { ArrowRight, Compass, ShieldCheck, HelpCircle, Flame, ArrowUpRight, TrendingDown, Zap } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';

// ─── Count-up hook ───────────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1800, active = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [active, target, duration]);
  return count;
}

// ─── Intersection observer hook ──────────────────────────────────────────────
function useInView(threshold = 0.3) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setInView(true);
    }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}



// ─── Feature definitions ──────────────────────────────────────────────────────
const features = [
  {
    id: 'calculator',
    icon: Compass,
    title: 'Emissions',
    subtitle: 'Calculator',
    route: '/calculator',
    tags: ['Transport', 'Electricity', 'Diet', 'Waste', 'IPCC Factors'],
    desc: 'Calculate your footprint in under 3 minutes. Breaks down daily consumption and displays real-time category ratings.',
    bars: [
      { cat: 'Transport', kg: 3.2, pct: 64, color: '#7ed957' },
      { cat: 'Electricity', kg: 1.8, pct: 36, color: '#5bc8a8' },
      { cat: 'Diet', kg: 1.2, pct: 24, color: '#f5a623' },
      { cat: 'Waste', kg: 0.6, pct: 12, color: '#e05c5c' },
    ],
  },
  {
    id: 'analytics',
    icon: ShieldCheck,
    title: 'Smart',
    subtitle: 'Analytics',
    route: '/dashboard',
    tags: ['Recharts', 'Trend Analysis', 'Benchmarks', 'Equivalents'],
    desc: 'Visualize your progress. Compare your footprint against global averages and sustainable climate targets.',
    trend: [4.8, 4.2, 3.9, 3.5, 3.1, 2.8, 2.4],
  },
  {
    id: 'coach',
    icon: HelpCircle,
    title: 'AI Carbon',
    subtitle: 'Coach',
    route: '/coach',
    tags: ['Gemini 1.5', 'Streaming', 'Context-Aware', 'Intent Heuristics'],
    desc: 'Ask questions and receive tailored, streaming sustainability tips in real-time, backed by your context.',
    messages: [
      { role: 'user', text: 'How can I reduce my transport emissions?' },
      { role: 'ai', text: 'Switch to public transport 3×/week — saves ~1.2 kg CO₂ daily. Cycling short trips adds up fast! 🌿' },
    ],
  },
  {
    id: 'goals',
    icon: Flame,
    title: 'Gamified',
    subtitle: 'Challenges',
    route: '/goals',
    tags: ['Green Points', 'Streak Calendar', 'Badges', 'Milestones'],
    desc: 'Set custom carbon saving goals, join weekly eco-challenges, track calendar reminders, and level up your badges.',
    badges: [
      { emoji: '🌱', name: 'Sprout', earned: true },
      { emoji: '⚡', name: 'Watt Saver', earned: true },
      { emoji: '🚲', name: 'Cyclist', earned: true },
      { emoji: '🏆', name: 'Eco Hero', earned: false },
      { emoji: '🔥', name: '7-Day Streak', earned: false },
      { emoji: '🌍', name: 'Earth Guard', earned: false },
    ],
    streak: 5,
  },
] as const;

// ─── Preview panels ───────────────────────────────────────────────────────────
const CalculatorPreview: React.FC<{ active: boolean }> = ({ active }) => (
  <div className="space-y-3">
    <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Daily footprint · kg CO₂</p>
    {(features[0] as any).bars.map((b: any, i: number) => (
      <div key={b.cat} className="space-y-1">
        <div className="flex justify-between text-[10px] font-semibold text-text">
          <span>{b.cat}</span><span>{b.kg} kg</span>
        </div>
        <div className="h-2 bg-border rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: active ? `${b.pct}%` : '0%', background: b.color, transitionDelay: `${i * 120}ms` }}
          />
        </div>
      </div>
    ))}
    <div className="flex justify-between items-center pt-2 border-t border-border">
      <span className="text-[10px] text-muted-foreground font-medium">Total today</span>
      <span className="text-sm font-black font-heading text-heading">6.8 kg CO₂</span>
    </div>
  </div>
);

const AnalyticsPreview: React.FC<{ active: boolean }> = ({ active }) => {
  const trend = (features[1] as any).trend as number[];
  const max = Math.max(...trend);
  const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J'];
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-end gap-1 h-24 px-1">
        {trend.map((v, i) => (
          <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1">
            <div
              className="w-full rounded-t-lg transition-all duration-700 ease-out"
              style={{
                height: active ? `${(v / max) * 100}%` : '0%',
                background: i === trend.length - 1 ? '#7ed957' : 'var(--surface)',
                border: '1px solid var(--border)',
                transitionDelay: `${i * 80}ms`,
              }}
            />
            <span className="text-[8px] text-muted-foreground">{months[i]}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 bg-primary/10 rounded-xl px-3 py-2">
        <TrendingDown size={14} className="text-primary flex-shrink-0" />
        <p className="text-[10px] font-semibold text-heading">
          Down <span className="text-primary">50%</span> from January — keep going!
        </p>
      </div>
    </div>
  );
};

const CoachPreview: React.FC<{ active: boolean }> = ({ active }) => {
  const [showAi, setShowAi] = useState(false);
  const [typing, setTyping] = useState(false);
  const msgs = (features[2] as any).messages as { role: string; text: string }[];

  useEffect(() => {
    if (!active) { setShowAi(false); setTyping(false); return; }
    const t1 = setTimeout(() => setTyping(true), 600);
    const t2 = setTimeout(() => { setTyping(false); setShowAi(true); }, 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [active]);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <div className="bg-primary/10 border border-primary/20 rounded-2xl rounded-tr-sm px-3 py-2 max-w-[80%]">
          <p className="text-[10px] text-heading font-medium">{msgs[0].text}</p>
        </div>
      </div>
      {typing && !showAi && (
        <div className="flex gap-1 items-center px-3 py-2 bg-surface border border-border rounded-2xl rounded-tl-sm w-fit">
          {[0, 1, 2].map(i => (
            <span key={i} className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
      )}
      {showAi && (
        <div className="flex gap-2 items-start">
          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Zap size={10} className="text-primary" />
          </div>
          <div className="bg-surface border border-border rounded-2xl rounded-tl-sm px-3 py-2 max-w-[85%]">
            <p className="text-[10px] text-text leading-relaxed">{msgs[1].text}</p>
          </div>
        </div>
      )}
    </div>
  );
};

const GamifyPreview: React.FC<{ active: boolean }> = ({ active }) => {
  const badges = (features[3] as any).badges as { emoji: string; name: string; earned: boolean }[];
  const streak = (features[3] as any).streak as number;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Flame size={14} className="text-orange-400" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Current streak</span>
        <span className="ml-auto text-sm font-black font-heading text-heading">{streak} days 🔥</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {badges.map((b, i) => (
          <div
            key={b.name}
            className={`flex flex-col items-center gap-1 rounded-xl p-2 border transition-all duration-500 ${b.earned ? 'border-primary/30 bg-primary/10' : 'border-border bg-surface/40 opacity-40'}`}
            style={{ transitionDelay: active ? `${i * 80}ms` : '0ms', transform: active && b.earned ? 'scale(1)' : 'scale(0.92)' }}
          >
            <span className="text-lg">{b.emoji}</span>
            <span className="text-[8px] font-bold text-center text-text leading-tight">{b.name}</span>
          </div>
        ))}
      </div>
      <p className="text-[9px] text-muted-foreground text-center">3 more badges to unlock — keep reducing!</p>
    </div>
  );
};

// ─── Main Landing component ───────────────────────────────────────────────────
export const Landing: React.FC = () => {
  const { user } = useAppStore();
  const [activeTab, setActiveTab] = useState(0);
  const [tabActive, setTabActive] = useState(false);

  // stats count-up trigger
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsInView, setStatsInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStatsInView(true); }, { threshold: 0.4 });
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  // feature section in-view
  const { ref: featRef, inView: featInView } = useInView(0.2);

  // trigger preview animation on tab switch or scroll-into-view
  useEffect(() => {
    setTabActive(false);
    const t = setTimeout(() => setTabActive(featInView), 80);
    return () => clearTimeout(t);
  }, [activeTab, featInView]);

  const active = features[activeTab];
  const ActiveIcon = active.icon;

  // count-up values for stats strip
  const stat0 = useCountUp(48, 1800, statsInView);
  const stat1 = useCountUp(20, 1800, statsInView);
  const stat2 = useCountUp(1500, 1800, statsInView);

  return (
    <div className="space-y-16 sm:space-y-24 md:space-y-32 py-0 selection:bg-primary selection:text-primary-foreground text-text bg-background">

      {/* ── HERO ── */}
      <section className="min-h-[80vh] md:min-h-[calc(100vh-80px)] flex flex-col relative px-4 sm:px-6 md:px-16 overflow-hidden">
        <div className="absolute inset-x-0 top-[10%] md:top-[8%] flex items-start justify-center pointer-events-none select-none overflow-hidden" style={{ zIndex: 2 }}>
          <span className="font-heading font-black lowercase leading-none whitespace-nowrap text-heading opacity-10" style={{ fontSize: 'clamp(100px, 18vw, 300px)', letterSpacing: '-0.05em' }}>
            carbonly
          </span>
        </div>
        <div className="absolute right-[5%] md:right-[12%] top-[5%] md:top-[3%] pointer-events-none" style={{ zIndex: 1 }}>
          <div className="float-anim pointer-events-auto transition-transform duration-500 hover:scale-105">
            <Logo className="w-[160px] h-[160px] sm:w-[380px] sm:h-[380px] md:w-[500px] md:h-[500px] lg:w-[620px] lg:h-[620px] xl:w-[720px] xl:h-[720px] drop-shadow-[0_25px_60px_rgba(126,217,87,0.25)]" />
          </div>
        </div>
        <div className="flex-1" />
        <div className="pb-8 max-w-xl" style={{ zIndex: 3 }}>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-primary leading-[1.05] font-heading">
            Your actions build <br /> our future.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-text font-medium max-w-md leading-relaxed">
            Understand, monitor, and reduce your daily carbon footprint through intelligent, customized AI coaching.
          </p>
          <div className="pt-7">
            <Link to={user ? '/calculator' : '/signup'} className="sohub-pill-btn text-white group py-1.5 pr-1.5 pl-6">
              <span className="font-bold text-xs uppercase tracking-wider">Start Estimating</span>
              <span className="sohub-pill-btn-icon text-white bg-white/20"><ArrowRight size={16} /></span>
            </Link>
          </div>
        </div>
        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-t border-border pt-5 pb-6" style={{ zIndex: 3 }}>
          <span className="flex items-center gap-2 select-none">
            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-ping" /> Scroll
          </span>
          <span className="select-none">Target: &lt; 2.0t CO2 / Year</span>
        </div>
      </section>

      {/* ── STATS STRIP — animated count-up ── */}
      <section className="px-4 sm:px-6 md:px-16" ref={statsRef}>
        <div className="bg-card border border-border shadow-[0_8px_30px_rgba(7,17,31,0.02)] p-5 sm:p-8 md:p-16 grid grid-cols-1 md:grid-cols-3 gap-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">Global Standard</span>
            <h2 className="text-4xl font-extrabold text-heading font-heading tracking-tight">{(stat0 / 10).toFixed(1)} tonnes</h2>
            <p className="text-sm text-text leading-relaxed">Average yearly carbon footprint per human capita today.</p>
          </div>

          <div className="space-y-2 border-t md:border-t-0 md:border-l border-border pt-6 md:pt-0 md:pl-8">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">Target Limit</span>
            <h2 className="text-4xl font-extrabold text-primary font-heading tracking-tight">{(stat1 / 10).toFixed(1)} tonnes</h2>
            <p className="text-sm text-text leading-relaxed">Cap needed by 2050 to keep warming under 1.5°C thresholds.</p>
          </div>

          <div className="space-y-2 border-t md:border-t-0 md:border-l border-border pt-6 md:pt-0 md:pl-8">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">Carbonly Impact</span>
            <h2 className="text-4xl font-extrabold text-heading font-heading tracking-tight">{stat2}+ kg</h2>
            <p className="text-sm text-text leading-relaxed">Average carbon savings achieved annually per active user.</p>
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE FEATURE TABS ── */}
      <section className="space-y-10 px-4 sm:px-6 md:px-16" ref={featRef}>
        <div className="space-y-3">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground block">Platform Features</span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-none text-heading">
            We are an <span className="text-primary italic">unusual</span> green coach
          </h2>
          <p className="text-text max-w-lg text-sm sm:text-base leading-relaxed">
            Adapting cutting-edge digital features to transform your ecological footprint into a sustainable lifestyle.
          </p>
        </div>

        {/* Tab strip */}
        <div className="flex gap-2 flex-wrap">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <button
                key={f.id}
                onClick={() => setActiveTab(i)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ${
                  activeTab === i
                    ? 'bg-primary text-white border-primary shadow-lg scale-105'
                    : 'bg-surface text-text border-border hover:border-heading/30 hover:text-heading'
                }`}
              >
                <Icon size={12} />
                {f.subtitle}
              </button>
            );
          })}
        </div>

        {/* Tab body — two columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left — feature detail */}
          <div className="bg-card border border-border rounded-3xl p-5 sm:p-8 md:p-12 space-y-6 relative overflow-hidden group hover:border-primary/20 hover:shadow-[0_16px_50px_rgba(126,217,87,0.08)] transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/3 to-transparent pointer-events-none" />
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                <ActiveIcon size={22} className="text-primary" />
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-widest text-primary">Feature {activeTab + 1} of {features.length}</p>
                <h3 className="text-2xl font-black font-heading text-heading tracking-tight leading-none">
                  {active.title} <span className="text-muted-foreground font-normal">{active.subtitle}</span>
                </h3>
              </div>
            </div>
            <p className="text-sm text-text leading-relaxed">{active.desc}</p>
            <div className="flex flex-wrap gap-2">
              {active.tags.map((tag) => (
                <span key={tag} className="bg-surface text-heading font-semibold px-3 py-1.5 rounded-full text-[10px] hover:bg-primary hover:text-primary-foreground transition-colors duration-300 border border-border cursor-default">
                  {tag}
                </span>
              ))}
            </div>
            <Link
              to={user ? active.route : '/signup'}
              className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-heading hover:text-primary transition-colors group/link"
            >
              <span>Explore {active.subtitle}</span>
              <ArrowUpRight size={14} className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
            </Link>
          </div>

          {/* Right — live animated preview */}
          <div className="glass-panel p-4 sm:p-6 rounded-3xl space-y-4 relative overflow-hidden">
            {/* Window chrome */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Live Preview</p>
              </div>
              <div className="flex gap-1.5">
                {['#e05c5c', '#f5a623', '#7ed957'].map(c => (
                  <span key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                ))}
              </div>
            </div>
            <div className="h-px bg-border" />
            <div className="min-h-[180px]">
              {activeTab === 0 && <CalculatorPreview active={tabActive} />}
              {activeTab === 1 && <AnalyticsPreview active={tabActive} />}
              {activeTab === 2 && <CoachPreview active={tabActive} />}
              {activeTab === 3 && <GamifyPreview active={tabActive} />}
            </div>
          </div>
        </div>

        {/* Pagination dots */}
        <div className="flex items-center justify-center gap-2 pt-2">
          {features.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveTab(i)}
              aria-label={`Feature ${i + 1}`}
              className={`rounded-full transition-all duration-300 ${activeTab === i ? 'w-6 h-2 bg-heading' : 'w-2 h-2 bg-border hover:bg-muted-foreground'}`}
            />
          ))}
        </div>
      </section>

      {/* ── CTA SECTION ── */}
      <section className="relative py-12 px-4 sm:px-6 md:px-16 overflow-hidden rounded-3xl pb-24">
        <div className="absolute top-[20%] right-[10%] w-[350px] h-[350px] bg-primary/10 rounded-full blur-3xl pointer-events-none float-anim" />

        <div className="space-y-12">
          <h2 className="text-4xl sm:text-7xl md:text-9xl font-black tracking-tighter leading-[0.85] font-heading text-heading flex flex-col uppercase">
            <span className="text-stroke-dark">DON'T BE</span>
            <span className="text-primary font-black">SHY.</span>
          </h2>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/signup" className="sohub-pill-btn text-white group py-1.5 pr-1.5 pl-6">
              <span className="font-bold text-xs uppercase tracking-wider">Join Platform</span>
              <span className="sohub-pill-btn-icon text-white bg-white/20"><ArrowUpRight size={16} /></span>
            </Link>
            <Link to="/login" className="px-6 py-3.5 rounded-full bg-transparent border border-border hover:border-text hover:bg-surface text-[10px] font-bold tracking-widest uppercase text-text hover:text-heading transition-all">
              Log In to Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
