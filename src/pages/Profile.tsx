import React from 'react';
import { useAppStore } from '@/store/useAppStore';
import { logCustomEvent } from '@/services/analyticsGa';
import { Award, History, Trash2 } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, history, clearHistory } = useAppStore();

  const BADGES = [
    { id: 'badge-seedling', name: '🌱 Seedling', desc: 'Welcome to the platform! Signed up for climate action.' },
    { id: 'badge-calculator', name: '📊 Footprint Solver', desc: 'Completed your first carbon footprint evaluation.' },
    { id: 'badge-goalgetter', name: '🎯 Goal Getter', desc: 'Set and successfully achieved a custom carbon goal.' },
    { id: 'badge-challenger', name: '⚡ Eco Challenger', desc: 'Completed your first sustainability challenge.' },
    { id: 'badge-champion', name: '🏆 Eco Champion', desc: 'Completed all challenges in the catalogue.' },
    { id: 'badge-bronze', name: '🥉 Bronze Member', desc: 'Accumulated over 100 Green Points.' },
    { id: 'badge-silver', name: '🥈 Silver Member', desc: 'Accumulated over 500 Green Points.' },
    { id: 'badge-gold', name: '🥇 Gold Protector', desc: 'Accumulated over 1000 Green Points.' },
  ];

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear your calculation history?')) {
      clearHistory();
      logCustomEvent('history_cleared');
    }
  };

  const getLevelBadgeName = (level: number) => {
    switch (level) {
      case 1: return '🌱 Seedling';
      case 2: return '🌿 Eco Explorer';
      case 3: return '🌳 Green Guardian';
      case 4: return '🌍 Planet Protector';
      default: return '🌱 Seedling';
    }
  };

  // Calculate percentage toward next level (up to level 4)
  const getLevelProgress = () => {
    if (!user) {
      return 0;
    }
    const currentPoints = user.greenPoints;
    const currentLevel = user.level;
    
    if (currentLevel >= 4) {
      return 100;
    }
    
    // Level up thresholds: level 2 at 300, level 3 at 600, level 4 at 900
    const basePoints = (currentLevel - 1) * 300;
    const progressPoints = currentPoints - basePoints;
    
    return Math.min(100, Math.round((progressPoints / 300) * 100));
  };

  return (
    <div className="space-y-8 py-2 relative px-4">
      {/* Floating background graphics */}
      <div className="absolute left-[10%] top-[10%] w-[250px] h-[250px] rounded-full bg-primary/5 blur-3xl pointer-events-none float-anim" />
      <div className="absolute right-[10%] bottom-[10%] w-[200px] h-[200px] rounded-full bg-emerald-500/5 blur-3xl pointer-events-none float-anim" style={{ animationDelay: '-3s' }} />

      {/* Profile Header */}
      <div className="border-b border-border pb-6 relative z-10 space-y-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">
          👤 Eco Account
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter leading-[0.9] font-heading text-heading">
          USER <br />
          <span className="text-stroke-dark">PROFILE.</span>
        </h1>
        <p className="text-xs text-muted-foreground font-medium">Monitor levels, unlocked badges, and footprint logs history</p>
      </div>

      {user ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
          {/* Left Column: Progress & Stats */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-panel glass-panel-hover rounded-[2.5rem] p-4 sm:p-6 md:p-8 border border-border shadow-glass flex flex-col items-center text-center space-y-5">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-primary/15 text-primary border border-primary/30 shadow-sm flex items-center justify-center font-black text-4xl font-heading animate-pulse-glow">
                  {user.displayName.charAt(0).toUpperCase()}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-yellow-400 text-slate-950 font-black text-xs w-7 h-7 rounded-full flex items-center justify-center border-2 border-card shadow-md">
                  {user.level}
                </div>
              </div>

              <div className="space-y-1">
                <h2 className="text-2xl font-black font-heading text-heading tracking-tight leading-none">{user.displayName}</h2>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">{user.email}</span>
              </div>

              <div className="w-full bg-surface border border-border rounded-2xl p-4 text-left space-y-3.5">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span className="text-muted-foreground">Level Progress</span>
                  <span className="text-primary">{getLevelProgress()}%</span>
                </div>
                
                <div className="w-full bg-surface h-2 rounded-full overflow-hidden border border-border">
                  <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${getLevelProgress()}%` }} />
                </div>

                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80 pt-1">
                  <span>Lvl {user.level}: {getLevelBadgeName(user.level).split(' ').slice(1).join(' ')}</span>
                  <span>{user.greenPoints} / {user.level < 4 ? user.level * 300 : '∞'} GP</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full text-[10px] font-bold uppercase tracking-widest text-muted-foreground pt-1">
                <div className="bg-surface border border-border rounded-2xl p-4 flex flex-col items-center gap-1">
                  <span className="text-2xl font-black text-heading font-heading leading-none">{user.greenPoints}</span>
                  <span>Total GP</span>
                </div>
                <div className="bg-surface border border-border rounded-2xl p-4 flex flex-col items-center gap-1">
                  <span className="text-2xl font-black text-heading font-heading leading-none">{user.streak} days</span>
                  <span>Streak</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Badges Showcase */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-panel rounded-[2.5rem] p-4 sm:p-6 md:p-8 border border-border space-y-5">
              <h2 className="text-lg font-bold font-heading text-heading flex items-center gap-2">
                <Award size={20} className="text-yellow-500" /> Badges Showcase
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {BADGES.map((badge) => {
                  const isUnlocked = user.unlockedBadges.includes(badge.id);
                  return (
                    <div 
                      key={badge.id}
                      className={`flex gap-3.5 items-start p-4 rounded-[1.75rem] border transition-all duration-500 ${
                        isUnlocked 
                          ? 'bg-surface border-primary text-heading shadow-sm' 
                          : 'bg-surface/40 border-border text-muted-foreground opacity-45'
                      }`}
                    >
                      <div className={`p-2.5 rounded-xl flex-shrink-0 text-xl ${isUnlocked ? 'bg-primary/10 border border-primary/20' : 'bg-surface'}`}>
                        {badge.name.split(' ')[0]}
                      </div>
                      <div className="space-y-1">
                        <h3 className={`text-sm font-bold font-heading ${isUnlocked ? 'text-primary' : ''}`}>
                          {badge.name.split(' ').slice(1).join(' ')}
                        </h3>
                        <p className="text-[11px] leading-relaxed font-medium">{badge.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-[2.5rem] p-8 text-center border border-border text-muted-foreground text-xs relative z-10">
          <p>Please log in or sign up to view your profile and achievements.</p>
        </div>
      )}

      {/* History Log section */}
      <section className="space-y-4 relative z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold font-heading text-heading flex items-center gap-2">
            <History size={20} className="text-primary" /> Footprint Logs History
          </h2>
          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-destructive transition-colors py-2 px-4 rounded-xl hover:bg-surface border border-transparent hover:border-border"
            >
              <Trash2 size={13} /> Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="glass-panel rounded-[2rem] p-8 text-center border border-border text-muted-foreground text-xs">
            No history logs found. Complete a footprint evaluation to record it here.
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((entry) => (
              <div 
                key={entry.id}
                className="glass-panel glass-panel-hover rounded-2xl p-3 sm:p-4 md:px-6 border border-border flex flex-wrap items-center justify-between gap-4 text-sm shadow-glass-sm bg-card"
              >
                <div>
                  <span className="text-lg font-black text-heading block font-heading leading-tight">
                    {entry.result.grandTotalMonthlyKg} kg CO₂e <span className="text-[11px] text-muted-foreground font-semibold">({entry.result.grandTotalYearlyTonnes} t/year)</span>
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider block mt-0.5">
                    Calculated on {new Date(entry.timestamp).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5 sm:gap-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  <div className="flex flex-col items-center bg-surface border border-border rounded-xl px-3 py-1.5 min-w-[70px]">
                    <span className="text-emerald-600 font-extrabold text-xs">{entry.result.transport.total} kg</span>
                    <span>Transport</span>
                  </div>
                  <div className="flex flex-col items-center bg-surface border border-border rounded-xl px-3 py-1.5 min-w-[70px]">
                    <span className="text-yellow-600 font-extrabold text-xs">{entry.result.electricity.total} kg</span>
                    <span>Energy</span>
                  </div>
                  <div className="flex flex-col items-center bg-surface border border-border rounded-xl px-3 py-1.5 min-w-[70px]">
                    <span className="text-blue-600 font-extrabold text-xs">{entry.result.food.total} kg</span>
                    <span>Food</span>
                  </div>
                  <div className="flex flex-col items-center bg-surface border border-border rounded-xl px-3 py-1.5 min-w-[70px]">
                    <span className="text-red-600 font-extrabold text-xs">{entry.result.waste.total} kg</span>
                    <span>Waste</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
