import React, { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { getChallengeCalendarLink } from '@/services/calendarService';
import { logCustomEvent } from '@/services/analyticsGa';
import { Target, Calendar, Plus, CheckCircle, Award } from 'lucide-react';

export const Goals: React.FC = () => {
  const { goals, challenges, addGoal, updateGoalProgress, joinChallenge, completeChallenge } = useAppStore();
  
  // Goal Modal/Form inputs
  const [modalOpen, setModalOpen] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCategory, setGoalCategory] = useState<'transport' | 'electricity' | 'food' | 'waste'>('transport');
  const [targetKg, setTargetKg] = useState(20);
  const [deadline, setDeadline] = useState('');

  // Update progress input list
  const [progressUpdates, setProgressUpdates] = useState<Record<string, number>>({});

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle || !deadline) {
      return;
    }

    addGoal({
      title: goalTitle,
      category: goalCategory,
      targetReductionKg: targetKg,
      deadline,
    });

    logCustomEvent('goal_created', {
      category: goalCategory,
      target_kg: targetKg,
    });

    // Reset inputs
    setGoalTitle('');
    setTargetKg(20);
    setDeadline('');
    setModalOpen(false);
  };

  const handleUpdateProgress = (goalId: string) => {
    const amount = progressUpdates[goalId] || 0;
    if (amount <= 0) {
      return;
    }
    
    updateGoalProgress(goalId, amount);
    logCustomEvent('goal_progress_updated', { amount_kg: amount });
    
    // Clear update input value
    setProgressUpdates((prev) => ({ ...prev, [goalId]: 0 }));
  };

  const handleJoinChallenge = (challengeId: string, title: string) => {
    joinChallenge(challengeId);
    logCustomEvent('challenge_joined', { challenge_title: title });
  };

  const handleCompleteChallenge = (challengeId: string, title: string) => {
    completeChallenge(challengeId);
    logCustomEvent('challenge_completed', { challenge_title: title });
  };

  return (
    <div className="space-y-8 py-2 relative px-4">
      {/* Floating background graphics */}
      <div className="absolute right-[10%] top-[15%] w-[250px] h-[250px] rounded-full bg-primary/5 blur-3xl pointer-events-none float-anim" />
      <div className="absolute left-[5%] bottom-[15%] w-[200px] h-[200px] rounded-full bg-emerald-500/5 blur-3xl pointer-events-none float-anim" style={{ animationDelay: '-2s' }} />

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-6 border-b border-white/5 pb-6 relative z-10">
        <div className="space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">
            🎯 Carbon Reduction
          </span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tighter leading-[0.9] font-heading text-white">
            GOALS & <br />
            <span className="text-stroke">CHALLENGES.</span>
          </h1>
          <p className="text-xs text-muted-foreground font-medium">Actionable steps to lock down your carbon emissions</p>
        </div>
        
        <button
          onClick={() => setModalOpen(true)}
          className="sohub-pill-btn text-white group py-1.5 pr-1.5 pl-6"
        >
          <span className="font-bold text-xs uppercase tracking-wider">Create Goal</span>
          <span className="sohub-pill-btn-icon text-white bg-slate-950/40">
            <Plus size={16} />
          </span>
        </button>
      </div>

      {/* Goal creation modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
          <div 
            className="w-full max-w-md glass-panel rounded-[2.5rem] p-8 border border-white/5 shadow-glass space-y-6 bg-slate-950/95"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">New Target</span>
              <h2 id="modal-title" className="text-2xl font-black font-heading text-white tracking-tight">Create Goal</h2>
            </div>
            
            <form onSubmit={handleCreateGoal} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="goalTitle" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
                  Goal Title
                </label>
                <input
                  id="goalTitle"
                  type="text"
                  required
                  className="w-full bg-white/5 border border-white/5 focus:border-primary/50 focus:ring-primary/20 rounded-2xl px-4 py-3 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 text-foreground transition-all shadow-inner"
                  placeholder="e.g., Cycle to office, Turn AC off"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="goalCategory" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
                  Emission Category
                </label>
                <div className="relative">
                  <select
                    id="goalCategory"
                    className="w-full bg-slate-950 border border-white/5 focus:border-primary/50 focus:ring-primary/20 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 text-foreground transition-all appearance-none cursor-pointer"
                    value={goalCategory}
                    onChange={(e) => setGoalCategory(e.target.value as any)}
                  >
                    <option value="transport" className="bg-slate-900">Transportation</option>
                    <option value="electricity" className="bg-slate-900">Home Energy</option>
                    <option value="food" className="bg-slate-900">Diet & Meals</option>
                    <option value="waste" className="bg-slate-900">Waste Management</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="space-y-3 bg-white/2 border border-white/5 p-4 rounded-2xl transition-all hover:bg-white/5">
                <div className="flex justify-between items-center text-xs">
                  <label htmlFor="targetKg" className="font-semibold text-muted-foreground uppercase tracking-wider">Target Reduction</label>
                  <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full border border-primary/25">{targetKg} kg CO₂</span>
                </div>
                <input
                  id="targetKg"
                  type="range"
                  min="5"
                  max="200"
                  step="5"
                  className="w-full"
                  value={targetKg}
                  onChange={(e) => setTargetKg(Number(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="deadline" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
                  Deadline Date
                </label>
                <input
                  id="deadline"
                  type="date"
                  required
                  className="w-full bg-white/5 border border-white/5 focus:border-primary/50 focus:ring-primary/20 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 text-foreground cursor-pointer"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>

              <div className="flex gap-4 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-muted-foreground font-semibold py-3 rounded-2xl transition-all text-xs border border-white/5 uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary hover:bg-primary/80 text-primary-foreground font-bold py-3 rounded-2xl transition-all shadow-neon-green text-xs uppercase tracking-wider"
                >
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid: Active Goals */}
      <section className="space-y-6 relative z-10">
        <h2 className="text-xl font-bold font-heading text-white flex items-center gap-2">
          <Target size={20} className="text-primary" /> Active Carbon Goals
        </h2>

        {goals.length === 0 ? (
          <div className="glass-panel rounded-[2rem] p-8 text-center border border-white/5 text-muted-foreground text-xs space-y-3">
            <p>You have no active goals. Setting custom reduction goals boosts motivation!</p>
            <button
              onClick={() => setModalOpen(true)}
              className="text-primary hover:underline font-bold uppercase tracking-wider"
            >
              Set your first goal +
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {goals.map((goal) => {
              const progressPercent = Math.round((goal.currentProgressKg / goal.targetReductionKg) * 100);
              const remainingVal = goal.targetReductionKg - goal.currentProgressKg;

              return (
                <div key={goal.id} className="glass-panel glass-panel-hover rounded-[2rem] p-6 border border-white/5 flex flex-col justify-between space-y-5 shadow-glass-sm relative overflow-hidden">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-primary uppercase tracking-widest bg-primary/10 rounded-full px-3 py-1 border border-primary/20">
                        {goal.category}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-medium">Until {goal.deadline}</span>
                    </div>
                    <h3 className="text-base font-bold text-white font-heading">{goal.title}</h3>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="text-primary">{progressPercent}% ({goal.currentProgressKg}/{goal.targetReductionKg} kg saved)</span>
                    </div>
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                      <div className="bg-primary h-full rounded-full transition-all duration-500 shadow-neon-green" style={{ width: `${progressPercent}%` }} />
                    </div>
                  </div>

                  {/* Goal Actions */}
                  {goal.completed ? (
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs py-3 bg-emerald-500/10 rounded-2xl justify-center border border-emerald-500/20 uppercase tracking-wider shadow-neon-emerald/5">
                      <CheckCircle size={15} /> Goal Completed! (+100 GP)
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 pt-3 border-t border-white/5">
                      <input
                        type="number"
                        min="1"
                        max={remainingVal}
                        className="w-20 bg-slate-950/50 border border-white/5 rounded-xl px-2.5 py-2 text-xs text-center focus:outline-none focus:border-primary/50 text-foreground font-semibold"
                        placeholder="kg"
                        value={progressUpdates[goal.id] || ''}
                        onChange={(e) => setProgressUpdates({ ...progressUpdates, [goal.id]: Number(e.target.value) })}
                      />
                      <button
                        onClick={() => handleUpdateProgress(goal.id)}
                        className="flex-1 bg-white/5 hover:bg-white/10 border border-white/5 text-[10px] font-bold uppercase tracking-widest text-foreground py-2 rounded-xl transition-all"
                      >
                        Log Savings
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section: Gamified Challenges */}
      <section className="space-y-6 relative z-10">
        <h2 className="text-xl font-bold font-heading text-white flex items-center gap-2">
          <Award size={20} className="text-yellow-400" /> Sustainability Challenges
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {challenges.map((challenge) => {
            const calLink = getChallengeCalendarLink(challenge.title, challenge.durationDays);

            return (
              <div key={challenge.id} className="glass-panel glass-panel-hover rounded-[2rem] p-6 border border-white/5 flex flex-col justify-between space-y-5 shadow-glass-sm relative overflow-hidden">
                {challenge.completed && (
                  <div className="absolute top-0 right-0 bg-emerald-500 text-slate-950 font-black text-[9px] px-3.5 py-1.5 rounded-bl-2xl uppercase tracking-wider flex items-center gap-1 shadow-neon-emerald/10">
                    <CheckCircle size={11} fill="currentColor" /> Completed
                  </div>
                )}
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center pr-16">
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                      {challenge.durationDays}-Day Challenge
                    </span>
                    <span className="text-[10px] font-extrabold text-yellow-400 uppercase tracking-widest bg-yellow-400/5 px-2.5 py-0.5 rounded-full border border-yellow-400/10">
                      +{challenge.pointsReward} GP
                    </span>
                  </div>
                  
                  <h3 className="text-base font-bold text-white font-heading">{challenge.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed font-medium">{challenge.description}</p>
                </div>

                <div className="flex gap-3 pt-4 border-t border-white/5 text-[10px] font-bold uppercase tracking-widest">
                  {!challenge.joined ? (
                    <button
                      onClick={() => handleJoinChallenge(challenge.id, challenge.title)}
                      className="flex-1 bg-primary hover:bg-primary/80 text-primary-foreground py-2.5 rounded-xl transition-all shadow-neon-green"
                    >
                      Join Challenge
                    </button>
                  ) : !challenge.completed ? (
                    <>
                      <a
                        href={calLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/5 text-foreground px-4 py-2.5 rounded-xl transition-all"
                        title="Add reminder to Google Calendar"
                      >
                        <Calendar size={14} /> Calendar
                      </a>
                      
                      <button
                        onClick={() => handleCompleteChallenge(challenge.id, challenge.title)}
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-xl transition-all"
                      >
                        Complete
                      </button>
                    </>
                  ) : (
                    <div className="w-full text-center text-xs text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 py-2.5 rounded-xl font-bold uppercase tracking-wider">
                      Claimed successfully! Streak incremented.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
