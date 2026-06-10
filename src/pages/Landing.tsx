import React from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { ArrowRight, Compass, ShieldCheck, HelpCircle, Flame, ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';

export const Landing: React.FC = () => {
  const { user } = useAppStore();

  const services = [
    {
      title: 'Emissions',
      subtitle: 'Calculator',
      tags: ['Transport', 'Electricity', 'Diet', 'Waste', 'IPCC Factors'],
      desc: 'Calculate your footprint in less than 3 minutes. Breaks down daily consumption and displays real-time category ratings.',
      icon: Compass
    },
    {
      title: 'Smart',
      subtitle: 'Analytics',
      tags: ['Recharts', 'Trend Analysis', 'Benchmarks', 'Equivalents'],
      desc: 'Visualize your progress. Compare your footprint against global averages and sustainable climate targets.',
      icon: ShieldCheck
    },
    {
      title: 'AI Carbon',
      subtitle: 'Coach',
      tags: ['Gemini 1.5', 'Streaming', 'Regional Languages', 'Intent Heuristics'],
      desc: 'Ask questions and receive tailored, streaming sustainability tips in regional languages, backed by your context.',
      icon: HelpCircle
    },
    {
      title: 'Gamified',
      subtitle: 'Challenges',
      tags: ['Green Points', 'Streak Calendar', 'Badges', 'Milestones'],
      desc: 'Set custom carbon saving goals, join weekly eco-challenges, track calendar reminders, and level up your badges.',
      icon: Flame
    }
  ];

  return (
    <div className="space-y-32 py-0 selection:bg-primary selection:text-primary-foreground text-slate-900 bg-[#edf2f5]">
      {/* HERO SECTION */}
      <section className="min-h-[calc(100vh-80px)] flex flex-col relative px-6 md:px-16 overflow-hidden">

        {/* ── LAYER 2: Giant dark brand word — the centerpiece ── */}
        <div className="absolute inset-x-0 top-[10%] md:top-[8%] flex items-start justify-center pointer-events-none select-none overflow-hidden" style={{ zIndex: 2 }}>
          <span
            className="font-heading font-black lowercase leading-none whitespace-nowrap text-[#0d131f]"
            style={{ fontSize: 'clamp(100px, 18vw, 300px)', letterSpacing: '-0.05em' }}
          >
            carbonly
          </span>
        </div>

        {/* ── LAYER 1: Logo — bigger, positioned upper-right, behind the giant text ── */}
        <div className="absolute right-[5%] md:right-[12%] top-[5%] md:top-[3%] pointer-events-none" style={{ zIndex: 1 }}>
          <div className="float-anim pointer-events-auto transition-transform duration-500 hover:scale-105">
            <Logo
              className="w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] md:w-[600px] md:h-[600px] lg:w-[750px] lg:h-[750px] xl:w-[850px] xl:h-[850px] drop-shadow-[0_25px_60px_rgba(39,183,165,0.3)]"
            />
          </div>
        </div>

        {/* ── LAYER 3: Headline + CTA — bottom-left, clearly below the giant text ── */}
        <div className="flex-1" />
        <div className="pb-8 max-w-xl" style={{ zIndex: 3 }}>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-primary leading-[1.05] font-heading">
            Your actions build <br />
            our future.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-500 font-medium max-w-md leading-relaxed">
            Understand, monitor, and reduce your daily carbon footprint through intelligent, customized AI coaching.
          </p>

          <div className="pt-7">
            <Link
              to={user ? '/calculator' : '/signup'}
              className="inline-flex items-center gap-4 bg-slate-950 hover:bg-slate-800 text-white pl-6 pr-2 py-2 rounded-full transition-all group shadow-md hover:shadow-lg hover:scale-[1.03] active:scale-100"
            >
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-300 group-hover:text-white transition-colors">Start Estimating</span>
              <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white transition-all group-hover:bg-primary group-hover:text-primary-foreground group-hover:rotate-45">
                <ArrowRight size={16} />
              </span>
            </Link>
          </div>
        </div>

        {/* ── Bottom scroll indicator ── */}
        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-400 border-t border-slate-300/40 pt-5 pb-6" style={{ zIndex: 3 }}>
          <span className="flex items-center gap-2 select-none">
            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-ping" /> Scroll
          </span>
          <span className="select-none">Target: &lt; 2.0t CO2 / Year</span>
        </div>
      </section>

      {/* STATS HIGHLIGHT */}
      <section className="px-6 md:px-16">
        <div className="bg-white border border-slate-950/5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-8 md:p-16 grid grid-cols-1 md:grid-cols-3 gap-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Global Standard</span>
            <h2 className="text-4xl font-extrabold text-[#0d131f] font-heading tracking-tight">4.8 tonnes</h2>
            <p className="text-sm text-slate-500 leading-relaxed">Average yearly carbon footprint per human capita today.</p>
          </div>

          <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-950/5 pt-6 md:pt-0 md:pl-8">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Target limit</span>
            <h2 className="text-4xl font-extrabold text-primary font-heading tracking-tight">2.0 tonnes</h2>
            <p className="text-sm text-slate-500 leading-relaxed">Cap needed by 2050 to keep warming under 1.5°C thresholds.</p>
          </div>

          <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-950/5 pt-6 md:pt-0 md:pl-8">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Carbonly Impact</span>
            <h2 className="text-4xl font-extrabold text-[#0d131f] font-heading tracking-tight">1500+ kg</h2>
            <p className="text-sm text-slate-500 leading-relaxed">Average carbon savings achieved annually per active user.</p>
          </div>
        </div>
      </section>

      {/* SERVICES BLOCK (SOHUB STYLED STACKING) */}
      <section className="space-y-12 px-6 md:px-16">
        <div className="space-y-3">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">Platform Features</span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-none text-[#0d131f]">
            We are an <span className="text-primary italic">unusual</span> green coach
          </h2>
          <p className="text-slate-500 max-w-lg text-sm sm:text-base leading-relaxed">
            Adapting cutting edge digital features to transform your ecological footprint into a sustainable lifestyle.
          </p>
        </div>

        <div className="space-y-8 pt-4">
          {services.map((svc, i) => {
             const Icon = svc.icon;
             return (
               <div 
                 key={i}
                 className="bg-white border border-slate-950/5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8 sm:gap-12 rounded-3xl relative overflow-hidden group hover:border-primary/20 hover:shadow-[0_16px_50px_rgba(39,183,165,0.08)] transition-all duration-500"
               >
                 <div className="space-y-6 md:max-w-[50%]">
                   <div className="space-y-2">
                     <h3 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0d131f] leading-none font-heading">
                       {svc.title} <br />
                       <span className="text-slate-400 font-normal">{svc.subtitle}</span>
                     </h3>
                   </div>

                   <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
                     {svc.desc}
                   </p>
                 </div>

                 <div className="flex flex-col gap-6 md:items-end justify-between h-full min-h-[120px]">
                   {/* Category Pills */}
                   <div className="flex flex-wrap gap-2 md:justify-end">
                     {svc.tags.map((tag) => (
                       <span key={tag} className="bg-slate-950/5 text-slate-700 font-semibold px-4 py-1.5 rounded-full text-xs hover:bg-primary hover:text-white transition-colors duration-300">
                         {tag}
                       </span>
                     ))}
                   </div>

                   {/* Icon Link trigger */}
                   <div className="flex items-center gap-3 text-[#0d131f]">
                     <span className="text-[10px] font-extrabold uppercase tracking-widest hidden sm:inline group-hover:text-primary transition-colors">
                       Explore {svc.subtitle}
                     </span>
                     <div className="w-12 h-12 rounded-full bg-slate-950/5 group-hover:bg-slate-950 group-hover:text-white border border-slate-950/10 flex items-center justify-center transition-all duration-500 transform group-hover:rotate-45">
                       <Icon size={18} />
                     </div>
                   </div>
                 </div>
               </div>
             );
           })}
        </div>
      </section>

      {/* CTA SECTION (SOHUB "DON'T BE SHY" COPIED STYLE) */}
      <section className="relative py-12 px-6 md:px-16 overflow-hidden rounded-3xl pb-24">
        <div className="absolute top-[20%] right-[10%] w-[350px] h-[350px] bg-primary/10 rounded-full blur-3xl pointer-events-none float-anim" />

        <div className="space-y-12">
          {/* Outlined "don't be shy" head */}
          <h2 className="text-7xl sm:text-9xl font-black tracking-tighter leading-[0.85] font-heading text-[#0d131f] flex flex-col uppercase">
            <span className="text-stroke-dark">DON'T BE</span>
            <span className="text-primary font-black">SHY.</span>
          </h2>

          <div className="flex flex-wrap items-center gap-6 pt-6">
            <Link
              to="/signup"
              className="inline-flex items-center gap-4 bg-slate-950 hover:bg-slate-900 text-white pl-6 pr-2.5 py-2.5 rounded-full transition-all group shadow-sm hover:scale-105"
            >
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-300 group-hover:text-white transition-colors">Join Platform</span>
              <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white transition-all group-hover:bg-primary group-hover:text-primary-foreground group-hover:rotate-45">
                <ArrowUpRight size={16} />
              </span>
            </Link>

            <Link
              to="/login"
              className="px-6 py-3.5 rounded-full bg-transparent border border-slate-950/15 hover:border-slate-950/35 hover:bg-slate-950/5 text-[10px] font-bold tracking-widest uppercase text-slate-800 hover:text-[#0d131f] transition-all"
            >
              Log In to Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
