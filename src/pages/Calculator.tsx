import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { TRANSPORT_FACTORS, ELECTRICITY_FACTORS, FOOD_FACTORS } from '@/data/emission-factors';
import { logCustomEvent } from '@/services/analyticsGa';
import { Car, Lightbulb, Soup, Trash2, ArrowLeft, ArrowRight, Save, Award } from 'lucide-react';

export const Calculator: React.FC = () => {
  const navigate = useNavigate();
  const { currentInput, updateInput, saveCalculation, user } = useAppStore();
  const [step, setStep] = useState(1); // Steps 1 to 4

  const handleNext = () => {
    setStep((s) => Math.min(4, s + 1));
  };

  const handlePrev = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = saveCalculation(currentInput);
    logCustomEvent('calculator_complete', {
      total_emissions: result.grandTotalMonthlyKg,
      vehicle_type: currentInput.vehicleType,
      diet_type: currentInput.dietType
    });
    navigate('/dashboard');
  };

  return (
    <div className="max-w-2xl mx-auto py-6 space-y-8 relative px-4">
      {/* Floating background graphics */}
      <div className="absolute right-[5%] top-[10%] w-[180px] h-[180px] rounded-full bg-primary/5 blur-3xl pointer-events-none float-anim" />
      <div className="absolute left-[5%] bottom-[10%] w-[180px] h-[180px] rounded-full bg-emerald-500/5 blur-3xl pointer-events-none float-anim" style={{ animationDelay: '-2s' }} />

      {/* Progress Header */}
      <div className="space-y-4 text-center relative z-10">
        <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">
          ⚡ 3-Minute Assessment
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter leading-[0.9] font-heading text-heading">
          CARBON <br />
          <span className="text-stroke-dark">CALCULATOR.</span>
        </h1>
        <p className="text-xs text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed">
          Estimate your monthly greenhouse emissions and get your sustainability grade.
        </p>
        
        {/* Interactive Step Indicator */}
        <div className="flex items-center justify-center gap-2 pt-6 max-w-lg mx-auto">
          {[1, 2, 3, 4].map((num) => {
            const labels = ['Transport', 'Energy', 'Food', 'Waste'];
            const isActive = step === num;
            const isCompleted = step > num;
            return (
              <React.Fragment key={num}>
                <div 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all duration-300 text-[10px] font-bold uppercase tracking-widest ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-neon-green scale-105'
                      : isCompleted
                        ? 'bg-primary/10 text-primary border border-primary/20'
                        : 'bg-surface text-muted-foreground border border-border'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center font-black text-[9px] ${
                    isActive ? 'bg-primary-foreground text-primary' : 'bg-surface'
                  }`}>
                    {num}
                  </span>
                  <span className="hidden sm:inline">{labels[num - 1]}</span>
                </div>
                {num < 4 && (
                  <div className={`h-px w-4 sm:w-8 transition-colors ${
                    step > num ? 'bg-primary/40' : 'bg-border'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="w-full glass-panel rounded-[2.5rem] p-4 sm:p-6 md:p-10 shadow-glass relative z-10 hover:border-primary/20 transition-all duration-500">
        
        {/* STEP 1: TRANSPORT */}
        {step === 1 && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex items-center gap-3 text-primary">
              <div className="bg-primary/10 p-2.5 rounded-xl border border-primary/20">
                <Car size={22} />
              </div>
              <div>
                <h2 className="text-xl font-bold font-heading text-heading leading-tight">Transportation Habits</h2>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Commuting & Travel Lifecycle</span>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="vehicleType" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
                  Primary Commuting Vehicle
                </label>
                <div className="relative">
                  <select
                    id="vehicleType"
                    className="w-full bg-surface border border-border focus:border-primary/50 focus:ring-primary/20 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 text-heading transition-all appearance-none cursor-pointer"
                    value={currentInput.vehicleType}
                    onChange={(e) => updateInput({ vehicleType: e.target.value as any })}
                  >
                    {Object.entries(TRANSPORT_FACTORS).map(([key, value]) => (
                      <option key={key} value={key} className="bg-card text-heading">
                        {value.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="space-y-3 bg-surface border border-border p-4 rounded-2xl transition-all hover:bg-surface/80 hover:border-primary/20">
                <div className="flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs">
                  <span className="font-semibold text-muted-foreground uppercase tracking-wider">Weekly Travel (Private vehicle)</span>
                  <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full border border-primary/25">{currentInput.weeklyKmPrivate} km</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="10"
                  className="w-full"
                  value={currentInput.weeklyKmPrivate}
                  onChange={(e) => updateInput({ weeklyKmPrivate: Number(e.target.value) })}
                />
              </div>

              <div className="space-y-3 bg-surface border border-border p-4 rounded-2xl transition-all hover:bg-surface/80 hover:border-primary/20">
                <div className="flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs">
                  <span className="font-semibold text-muted-foreground uppercase tracking-wider">Weekly Travel (Public Transit)</span>
                  <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full border border-primary/25">{currentInput.weeklyKmPublic} km</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="500"
                  step="5"
                  className="w-full"
                  value={currentInput.weeklyKmPublic}
                  onChange={(e) => updateInput({ weeklyKmPublic: Number(e.target.value) })}
                />
              </div>

              <div className="space-y-3 bg-surface border border-border p-4 rounded-2xl transition-all hover:bg-surface/80 hover:border-primary/20">
                <div className="flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs">
                  <span className="font-semibold text-muted-foreground uppercase tracking-wider">Monthly Flight Commutes</span>
                  <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full border border-primary/25">{currentInput.monthlyFlightsHours} hours</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="1"
                  className="w-full"
                  value={currentInput.monthlyFlightsHours}
                  onChange={(e) => updateInput({ monthlyFlightsHours: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: ELECTRICITY */}
        {step === 2 && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex items-center gap-3 text-primary">
              <div className="bg-primary/10 p-2.5 rounded-xl border border-primary/20">
                <Lightbulb size={22} />
              </div>
              <div>
                <h2 className="text-xl font-bold font-heading text-heading leading-tight">Home Energy Consumption</h2>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Electricity & Utility Profiles</span>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-3 bg-surface border border-border p-4 rounded-2xl transition-all hover:bg-surface/80 hover:border-primary/20">
                <div className="flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs">
                  <span className="font-semibold text-muted-foreground uppercase tracking-wider">Monthly Electricity Consumption</span>
                  <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full border border-primary/25">{currentInput.monthlyKwh} kWh</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="10"
                  className="w-full"
                  value={currentInput.monthlyKwh}
                  onChange={(e) => updateInput({ monthlyKwh: Number(e.target.value) })}
                />
                <p className="text-[10px] text-muted-foreground/80 mt-1 leading-none">Average household uses 150-300 kWh monthly.</p>
              </div>

              <div className="space-y-2">
                <label htmlFor="electricitySource" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
                  Electricity Power Source
                </label>
                <div className="relative">
                  <select
                    id="electricitySource"
                    className="w-full bg-surface border border-border focus:border-primary/50 focus:ring-primary/20 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 text-heading transition-all appearance-none cursor-pointer"
                    value={currentInput.electricitySource}
                    onChange={(e) => updateInput({ electricitySource: e.target.value as any })}
                  >
                    {Object.entries(ELECTRICITY_FACTORS).map(([key, value]) => (
                      <option key={key} value={key} className="bg-card text-heading">
                        {value.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="space-y-3 bg-surface border border-border p-4 rounded-2xl transition-all hover:bg-surface/80 hover:border-primary/20">
                <div className="flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs">
                  <span className="font-semibold text-muted-foreground uppercase tracking-wider">Monthly LPG Cylinder Refills</span>
                  <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full border border-primary/25">{currentInput.monthlyLpgCylinders} cylinders</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="1"
                  className="w-full"
                  value={currentInput.monthlyLpgCylinders}
                  onChange={(e) => updateInput({ monthlyLpgCylinders: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: FOOD */}
        {step === 3 && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex items-center gap-3 text-primary">
              <div className="bg-primary/10 p-2.5 rounded-xl border border-primary/20">
                <Soup size={22} />
              </div>
              <div>
                <h2 className="text-xl font-bold font-heading text-heading leading-tight">Food Preferences</h2>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Diet & Dining Habits</span>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="dietType" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
                  Primary Diet Type
                </label>
                <div className="relative">
                  <select
                    id="dietType"
                    className="w-full bg-surface border border-border focus:border-primary/50 focus:ring-primary/20 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 text-heading transition-all appearance-none cursor-pointer"
                    value={currentInput.dietType}
                    onChange={(e) => updateInput({ dietType: e.target.value as any })}
                  >
                    {Object.entries(FOOD_FACTORS).map(([key, value]) => (
                      <option key={key} value={key} className="bg-card text-heading">
                        {value.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="space-y-3 bg-surface border border-border p-4 rounded-2xl transition-all hover:bg-surface/80 hover:border-primary/20">
                <div className="flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs">
                  <span className="font-semibold text-muted-foreground uppercase tracking-wider">Weekly Dining Out / Takeout Meals</span>
                  <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full border border-primary/25">{currentInput.weeklyDiningOutCount} times</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="14"
                  step="1"
                  className="w-full"
                  value={currentInput.weeklyDiningOutCount}
                  onChange={(e) => updateInput({ weeklyDiningOutCount: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: WASTE */}
        {step === 4 && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex items-center gap-3 text-primary">
              <div className="bg-primary/10 p-2.5 rounded-xl border border-primary/20">
                <Trash2 size={22} />
              </div>
              <div>
                <h2 className="text-xl font-bold font-heading text-heading leading-tight">Waste Management</h2>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Recycling & Landfill Disposal</span>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-3 bg-surface border border-border p-4 rounded-2xl transition-all hover:bg-surface/80 hover:border-primary/20">
                <div className="flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs">
                  <span className="font-semibold text-muted-foreground uppercase tracking-wider">Weekly Waste Generation (Trash bags)</span>
                  <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full border border-primary/25">{currentInput.weeklyWasteBags} bags</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  className="w-full"
                  value={currentInput.weeklyWasteBags}
                  onChange={(e) => updateInput({ weeklyWasteBags: Number(e.target.value) })}
                />
                <p className="text-[10px] text-muted-foreground/80 mt-1 leading-none">Average bag weighs about 5 kg.</p>
              </div>

              <div className="space-y-3 bg-surface border border-border p-4 rounded-2xl transition-all hover:bg-surface/80 hover:border-primary/20">
                <div className="flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs">
                  <span className="font-semibold text-muted-foreground uppercase tracking-wider">Recycling & Composting Percentage</span>
                  <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full border border-primary/25">{currentInput.recyclingPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  className="w-full"
                  value={currentInput.recyclingPercent}
                  onChange={(e) => updateInput({ recyclingPercent: Number(e.target.value) })}
                />
              </div>

              {user && (
                <div className="flex items-center gap-3 bg-primary/10 border border-primary/20 rounded-2xl p-4 text-xs text-primary shadow-neon-green/10">
                  <Award size={20} className="flex-shrink-0 animate-bounce" />
                  <span>Submitting this calculation will reward you with <strong>50 Green Points</strong>!</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-border mt-8 relative z-10">
          <button
            type="button"
            onClick={handlePrev}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-heading transition-all rounded-xl focus:outline-none ${
              step === 1 ? 'opacity-0 pointer-events-none' : ''
            }`}
          >
            <ArrowLeft size={14} /> Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="sohub-pill-btn text-white group py-1.5 pr-1.5 pl-6"
            >
              <span className="font-bold text-xs uppercase tracking-wider">Continue</span>
              <span className="sohub-pill-btn-icon text-white bg-white/20">
                <ArrowRight size={16} />
              </span>
            </button>
          ) : (
            <button
              type="submit"
              className="sohub-pill-btn text-white group py-1.5 pr-1.5 pl-6"
              style={{ borderColor: 'rgba(126, 217, 87, 0.4)' }}
            >
              <span className="font-bold text-xs uppercase tracking-wider text-primary">Save & Calculate</span>
              <span className="sohub-pill-btn-icon text-primary bg-primary/20">
                <Save size={16} />
              </span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
