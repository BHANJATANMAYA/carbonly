/**
 * Zustand Global State Management Store.
 * Manages user auth state, calculation history, active goals, gamification scores (points, levels, badges),
 * and language preferences. Integrates client-side persistence (localStorage).
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  calculateFootprint,
  DEFAULT_CALCULATION_INPUT
} from '../data/emission-factors';
import type {
  FootprintCalculationInput,
  FootprintResult
} from '../data/emission-factors';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string;
  language: string;
  greenPoints: number;
  level: number; // 1: Seedling, 2: Eco Explorer, 3: Green Guardian, 4: Planet Protector
  streak: number;
  unlockedBadges: string[];
}

export interface Goal {
  id: string;
  title: string;
  category: 'transport' | 'electricity' | 'food' | 'waste';
  targetReductionKg: number;
  currentProgressKg: number;
  deadline: string;
  completed: boolean;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: 'transport' | 'electricity' | 'food' | 'waste';
  pointsReward: number;
  durationDays: number;
  joined: boolean;
  completed: boolean;
}

export interface CalculationEntry {
  id: string;
  timestamp: string;
  input: FootprintCalculationInput;
  result: FootprintResult;
}

interface AppState {
  // Auth state
  user: UserProfile | null;
  loading: boolean;
  
  // Footprint calculation state
  currentInput: FootprintCalculationInput;
  currentResult: FootprintResult | null;
  history: CalculationEntry[];

  // Goals & Challenges
  goals: Goal[];
  challenges: Challenge[];

  // Actions
  setUser: (user: Partial<UserProfile> | null) => void;
  setLoading: (loading: boolean) => void;
  setLanguage: (lang: string) => void;
  
  // Theme Actions
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  
  // Calculation actions
  updateInput: (input: Partial<FootprintCalculationInput>) => void;
  saveCalculation: (input: FootprintCalculationInput) => FootprintResult;
  clearHistory: () => void;

  // Goals & Challenges actions
  addGoal: (goal: Omit<Goal, 'id' | 'currentProgressKg' | 'completed'>) => void;
  updateGoalProgress: (id: string, amountKg: number) => void;
  toggleGoalComplete: (id: string) => void;
  joinChallenge: (id: string) => void;
  completeChallenge: (id: string) => void;

  // Gamification actions
  addPoints: (points: number) => void;
  checkBadgeUnlocks: () => string[];
}

const DEFAULT_CHALLENGES: Challenge[] = [
  {
    id: 'ch-1',
    title: 'Green Week Commute',
    description: 'Use public transport, bike, or walk for all commutes this week.',
    category: 'transport',
    pointsReward: 150,
    durationDays: 7,
    joined: false,
    completed: false
  },
  {
    id: 'ch-2',
    title: 'AC-Free Nights',
    description: 'Turn off the air conditioner at night for 5 consecutive days.',
    category: 'electricity',
    pointsReward: 200,
    durationDays: 5,
    joined: false,
    completed: false
  },
  {
    id: 'ch-3',
    title: 'Plant-Powered Days',
    description: 'Eat 100% plant-based (vegan) meals for 3 days in a row.',
    category: 'food',
    pointsReward: 100,
    durationDays: 3,
    joined: false,
    completed: false
  },
  {
    id: 'ch-4',
    title: 'Zero Waste Weekend',
    description: 'Produce zero single-use plastic trash for 48 hours.',
    category: 'waste',
    pointsReward: 120,
    durationDays: 2,
    joined: false,
    completed: false
  }
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      loading: false,
      currentInput: DEFAULT_CALCULATION_INPUT,
      currentResult: null,
      history: [],
      goals: [],
      challenges: DEFAULT_CHALLENGES,
      theme: 'light',

      setUser: (userData) =>
        set((state) => {
          if (userData === null) {
            return { user: null };
          }
          const existingUser = state.user || {
            uid: '',
            email: '',
            displayName: 'Eco Hero',
            language: 'en',
            greenPoints: 0,
            level: 1,
            streak: 0,
            unlockedBadges: []
          };
          return {
            user: { ...existingUser, ...userData } as UserProfile
          };
        }),

      setLoading: (loading) => set({ loading }),

      setLanguage: (lang) =>
        set((state) => {
          if (!state.user) {
            return {};
          }
          return { user: { ...state.user, language: lang } };
        }),

      toggleTheme: () =>
        set((state) => {
          const nextTheme = state.theme === 'light' ? 'dark' : 'light';
          return { theme: nextTheme };
        }),

      updateInput: (input) =>
        set((state) => ({
          currentInput: { ...state.currentInput, ...input }
        })),

      saveCalculation: (input) => {
        const result = calculateFootprint(input);
        const entry: CalculationEntry = {
          id: `calc_${Date.now()}`,
          timestamp: new Date().toISOString(),
          input,
          result
        };

        set((state) => {
          const newHistory = [entry, ...state.history].slice(0, 50); // limit to 50 entries
          const updatedState: Partial<AppState> = {
            currentInput: input,
            currentResult: result,
            history: newHistory
          };

          // Reward 50 Green Points for completing a footprint calculation
          if (state.user) {
            const nextPoints = state.user.greenPoints + 50;
            const nextLevel = Math.min(4, Math.floor(nextPoints / 300) + 1); // level up every 300 points
            
            // Check badges
            const currentBadges = [...state.user.unlockedBadges];
            if (!currentBadges.includes('badge-calculator')) {
              currentBadges.push('badge-calculator');
            }

            updatedState.user = {
              ...state.user,
              greenPoints: nextPoints,
              level: nextLevel,
              unlockedBadges: currentBadges
            };
          }

          return updatedState;
        });

        // Trigger side-effect check for badge unlocks
        get().checkBadgeUnlocks();

        return result;
      },

      clearHistory: () => set({ history: [], currentResult: null }),

      addGoal: (goalData) =>
        set((state) => {
          const newGoal: Goal = {
            ...goalData,
            id: `goal_${Date.now()}`,
            currentProgressKg: 0,
            completed: false
          };
          
          const updatedState: Partial<AppState> = {
            goals: [...state.goals, newGoal]
          };

          // Reward 20 points for setting a goal
          if (state.user) {
            const nextPoints = state.user.greenPoints + 20;
            const nextLevel = Math.min(4, Math.floor(nextPoints / 300) + 1);
            updatedState.user = {
              ...state.user,
              greenPoints: nextPoints,
              level: nextLevel
            };
          }

          return updatedState;
        }),

      updateGoalProgress: (id, amountKg) =>
        set((state) => {
          const nextGoals = state.goals.map((g) => {
            if (g.id !== id) {
              return g;
            }
            
            const nextProgress = Math.min(g.targetReductionKg, g.currentProgressKg + amountKg);
            const isCompleted = nextProgress >= g.targetReductionKg;
            
            return {
              ...g,
              currentProgressKg: nextProgress,
              completed: isCompleted
            };
          });

          const completedGoalJustNow = nextGoals.some(
            (g, i) => g.id === id && g.completed && !state.goals[i].completed
          );

          const updatedState: Partial<AppState> = { goals: nextGoals };

          // Reward points if goal completed
          if (completedGoalJustNow && state.user) {
            const nextPoints = state.user.greenPoints + 100; // 100 pts for goal completion
            const nextLevel = Math.min(4, Math.floor(nextPoints / 300) + 1);
            
            const currentBadges = [...state.user.unlockedBadges];
            if (!currentBadges.includes('badge-goalgetter')) {
              currentBadges.push('badge-goalgetter');
            }

            updatedState.user = {
              ...state.user,
              greenPoints: nextPoints,
              level: nextLevel,
              unlockedBadges: currentBadges
            };
          }

          return updatedState;
        }),

      toggleGoalComplete: (id) =>
        set((state) => {
          const nextGoals = state.goals.map((g) => {
            if (g.id !== id) {
              return g;
            }
            const nextComplete = !g.completed;
            return {
              ...g,
              completed: nextComplete,
              currentProgressKg: nextComplete ? g.targetReductionKg : 0
            };
          });
          return { goals: nextGoals };
        }),

      joinChallenge: (id) =>
        set((state) => ({
          challenges: state.challenges.map((c) =>
            c.id === id ? { ...c, joined: true } : c
          )
        })),

      completeChallenge: (id) =>
        set((state) => {
          const nextChallenges = state.challenges.map((c) =>
            c.id === id ? { ...c, completed: true } : c
          );
          
          const targetChallenge = state.challenges.find((c) => c.id === id);
          const pointsEarned = targetChallenge?.pointsReward ?? 50;

          const updatedState: Partial<AppState> = { challenges: nextChallenges };

          if (state.user) {
            const nextPoints = state.user.greenPoints + pointsEarned;
            const nextLevel = Math.min(4, Math.floor(nextPoints / 300) + 1);
            
            const currentBadges = [...state.user.unlockedBadges];
            if (!currentBadges.includes('badge-challenger')) {
              currentBadges.push('badge-challenger');
            }
            if (nextChallenges.every(c => c.completed) && !currentBadges.includes('badge-champion')) {
              currentBadges.push('badge-champion');
            }

            updatedState.user = {
              ...state.user,
              greenPoints: nextPoints,
              level: nextLevel,
              unlockedBadges: currentBadges,
              streak: state.user.streak + 1
            };
          }

          return updatedState;
        }),

      addPoints: (points) =>
        set((state) => {
          if (!state.user) {
            return {};
          }
          const nextPoints = state.user.greenPoints + points;
          const nextLevel = Math.min(4, Math.floor(nextPoints / 300) + 1);
          return {
            user: {
              ...state.user,
              greenPoints: nextPoints,
              level: nextLevel
            }
          };
        }),

      checkBadgeUnlocks: () => {
        const state = get();
        if (!state.user) {
          return [];
        }

        const currentBadges = [...state.user.unlockedBadges];
        const newUnlocks: string[] = [];

        // Check calculation count badge
        if (state.history.length >= 1 && !currentBadges.includes('badge-calculator')) {
          newUnlocks.push('badge-calculator');
        }
        if (state.history.length >= 5 && !currentBadges.includes('badge-veteran')) {
          newUnlocks.push('badge-veteran');
        }

        // Check point badges
        if (state.user.greenPoints >= 100 && !currentBadges.includes('badge-bronze')) {
          newUnlocks.push('badge-bronze');
        }
        if (state.user.greenPoints >= 500 && !currentBadges.includes('badge-silver')) {
          newUnlocks.push('badge-silver');
        }
        if (state.user.greenPoints >= 1000 && !currentBadges.includes('badge-gold')) {
          newUnlocks.push('badge-gold');
        }

        if (newUnlocks.length > 0) {
          set((s) => ({
            user: s.user
              ? {
                  ...s.user,
                  unlockedBadges: [...s.user.unlockedBadges, ...newUnlocks]
                }
              : null
          }));
        }

        return newUnlocks;
      }
    }),
    {
      name: 'carbonly-app-state',
      partialize: (state) => ({
        history: state.history,
        currentInput: state.currentInput,
        currentResult: state.currentResult,
        goals: state.goals,
        challenges: state.challenges,
        user: state.user,
        theme: state.theme
      })
    }
  )
);
