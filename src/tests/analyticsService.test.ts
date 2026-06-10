import { describe, it, expect, vi, beforeEach } from 'vitest';
import { classifyIntentHeuristic, analyzeQueryIntent, logAnalyticsEvent } from '../services/analyticsService';

describe('Analytics & Natural Language Service', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('classifyIntentHeuristic', () => {
    it('correctly classifies transport questions', () => {
      const result = classifyIntentHeuristic('how can I reduce my car mileage emissions?');
      expect(result.category).toBe('transport');
    });

    it('correctly classifies energy/electricity questions', () => {
      const result = classifyIntentHeuristic('how does switching to LEDs affect electricity bills?');
      expect(result.category).toBe('electricity');
    });

    it('correctly classifies food/diet questions', () => {
      const result = classifyIntentHeuristic('should I eat vegan meals to save carbon?');
      expect(result.category).toBe('food');
    });

    it('correctly classifies waste questions', () => {
      const result = classifyIntentHeuristic('what is the carbon footprint of landfills vs compost?');
      expect(result.category).toBe('waste');
    });

    it('ranks sentiment correctly based on word keywords', () => {
      const positiveResult = classifyIntentHeuristic('I love recycling and saving the planet, it makes me happy!');
      const negativeResult = classifyIntentHeuristic('It is very difficult and hard to cycle to work, it is wasteful.');
      
      expect(positiveResult.sentimentScore).toBeGreaterThan(0);
      expect(negativeResult.sentimentScore).toBeLessThan(0);
    });
  });

  describe('analyzeQueryIntent', () => {
    it('falls back to heuristics if API key is missing', async () => {
      vi.stubEnv('VITE_NATURAL_LANGUAGE_API_KEY', '');
      const result = await analyzeQueryIntent('composting food scrap bags');
      
      expect(result.category).toBe('waste');
      expect(result.sentimentScore).toBeDefined();
    });
  });

  describe('logAnalyticsEvent', () => {
    it('fires and completes silently without errors', async () => {
      vi.stubEnv('VITE_FIREBASE_PROJECT_ID', '');
      
      // Should log to console but not throw
      const consoleSpy = vi.spyOn(console, 'log');
      await expect(logAnalyticsEvent('test_event', { key: 'val' })).resolves.not.toThrow();
      expect(consoleSpy).toHaveBeenCalled();
    });
  });
});
