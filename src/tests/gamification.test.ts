import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../store/useAppStore';

describe('Gamification State Store', () => {
  beforeEach(() => {
    // Reset state before each test
    const store = useAppStore.getState();
    store.clearHistory();
    useAppStore.setState({
      user: {
        uid: 'user_123',
        email: 'test@test.com',
        displayName: 'Test Eco Hero',
        language: 'en',
        greenPoints: 0,
        level: 1,
        streak: 0,
        unlockedBadges: ['badge-seedling']
      },
      goals: [],
    });
  });

  it('correctly adds points and levels up user when threshold is crossed', () => {
    const store = useAppStore.getState();
    
    // Initial Level 1
    expect(store.user?.greenPoints).toBe(0);
    expect(store.user?.level).toBe(1);

    // Add 100 points
    store.addPoints(100);
    expect(useAppStore.getState().user?.greenPoints).toBe(100);
    expect(useAppStore.getState().user?.level).toBe(1); // still level 1 (threshold is every 300 points)

    // Add 250 more points (total 350)
    store.addPoints(250);
    expect(useAppStore.getState().user?.greenPoints).toBe(350);
    expect(useAppStore.getState().user?.level).toBe(2); // level up!
  });

  it('unlocks badges based on criteria', () => {
    const store = useAppStore.getState();
    
    // Set points to trigger bronze badge
    store.addPoints(150);
    store.checkBadgeUnlocks();
    expect(useAppStore.getState().user?.unlockedBadges).toContain('badge-bronze');

    // Set points to trigger silver badge
    store.addPoints(400); // 150 + 400 = 550
    store.checkBadgeUnlocks();
    expect(useAppStore.getState().user?.unlockedBadges).toContain('badge-silver');
  });

  it('registers goals and rewards points on goal completion', () => {
    const store = useAppStore.getState();
    
    store.addGoal({
      title: 'Bike to work',
      category: 'transport',
      targetReductionKg: 50,
      deadline: '2026-06-20',
    });

    const activeGoals = useAppStore.getState().goals;
    expect(activeGoals.length).toBe(1);
    expect(activeGoals[0].title).toBe('Bike to work');
    expect(activeGoals[0].completed).toBe(false);

    // Update progress partially
    store.updateGoalProgress(activeGoals[0].id, 30);
    expect(useAppStore.getState().goals[0].currentProgressKg).toBe(30);
    expect(useAppStore.getState().goals[0].completed).toBe(false);

    // Complete the goal
    store.updateGoalProgress(activeGoals[0].id, 20);
    expect(useAppStore.getState().goals[0].currentProgressKg).toBe(50);
    expect(useAppStore.getState().goals[0].completed).toBe(true);
    
    // Confirm points were rewarded (+100 GP for goal completion)
    // Note: Creating a goal rewards +20 GP, completing rewards +100 GP, total 120 GP
    expect(useAppStore.getState().user?.greenPoints).toBe(120);
  });

  it('correctly handles footprint calculation saving and history clear', () => {
    const store = useAppStore.getState();
    const input = {
      vehicleType: 'petrol_car' as const,
      weeklyKmPrivate: 100,
      weeklyKmPublic: 20,
      monthlyFlightsHours: 0,
      monthlyKwh: 150,
      electricitySource: 'national_avg' as const,
      monthlyLpgCylinders: 1,
      dietType: 'meat_medium' as const,
      weeklyDiningOutCount: 2,
      weeklyWasteBags: 3,
      recyclingPercent: 20,
    };

    const result = store.saveCalculation(input);
    expect(result.grandTotalMonthlyKg).toBeGreaterThan(0);
    
    const nextState = useAppStore.getState();
    expect(nextState.history.length).toBe(1);
    expect(nextState.currentResult).toEqual(result);
    // Setting footprint rewards 50 points
    expect(nextState.user?.greenPoints).toBe(50);
    expect(nextState.user?.unlockedBadges).toContain('badge-calculator');

    // Clear history
    store.clearHistory();
    const clearedState = useAppStore.getState();
    expect(clearedState.history.length).toBe(0);
    expect(clearedState.currentResult).toBeNull();
  });

  it('handles sustainability challenge joins and completions', () => {
    const store = useAppStore.getState();

    // Initial challenges list
    const initialChallenges = store.challenges;
    expect(initialChallenges.length).toBe(4);
    expect(initialChallenges[0].joined).toBe(false);

    // Join challenge
    const targetId = initialChallenges[0].id;
    store.joinChallenge(targetId);
    expect(useAppStore.getState().challenges[0].joined).toBe(true);
    expect(useAppStore.getState().challenges[0].completed).toBe(false);

    // Complete challenge
    const initialPoints = store.user?.greenPoints || 0;
    const initialStreak = store.user?.streak || 0;
    const reward = initialChallenges[0].pointsReward;

    store.completeChallenge(targetId);
    
    const nextState = useAppStore.getState();
    expect(nextState.challenges[0].completed).toBe(true);
    expect(nextState.user?.greenPoints).toBe(initialPoints + reward);
    expect(nextState.user?.streak).toBe(initialStreak + 1);
    expect(nextState.user?.unlockedBadges).toContain('badge-challenger');
  });

  it('updates profile settings and language configurations', () => {
    const store = useAppStore.getState();
    
    // Set language
    store.setLanguage('hi');
    expect(useAppStore.getState().user?.language).toBe('hi');

    // Set user profile data
    store.setUser({ displayName: 'New Name' });
    expect(useAppStore.getState().user?.displayName).toBe('New Name');
  });

  it('toggles goal completion state correctly', () => {
    const store = useAppStore.getState();
    
    store.addGoal({
      title: 'Eat Veg',
      category: 'food',
      targetReductionKg: 10,
      deadline: '2026-06-25',
    });

    const activeGoals = useAppStore.getState().goals;
    expect(activeGoals[0].completed).toBe(false);

    // Toggle complete
    store.toggleGoalComplete(activeGoals[0].id);
    expect(useAppStore.getState().goals[0].completed).toBe(true);
    expect(useAppStore.getState().goals[0].currentProgressKg).toBe(10);

    // Toggle back
    store.toggleGoalComplete(activeGoals[0].id);
    expect(useAppStore.getState().goals[0].completed).toBe(false);
    expect(useAppStore.getState().goals[0].currentProgressKg).toBe(0);
  });
});
