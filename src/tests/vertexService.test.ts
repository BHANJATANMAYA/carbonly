import { describe, it, expect, vi, beforeEach } from 'vitest';
import { cosineSimilarity, keywordSearch, searchTipsSemantically } from '../services/vertexService';
import { vertexCache } from '../utils/cache';

describe('Google Vertex AI Semantic Search Service', () => {
  beforeEach(() => {
    vertexCache.clear();
    vi.restoreAllMocks();
  });

  describe('cosineSimilarity', () => {
    it('calculates similarity correctly', () => {
      const vecA = [1, 2, 3];
      const vecB = [2, 4, 6]; // perfectly aligned, similarity should be 1
      expect(cosineSimilarity(vecA, vecB)).toBeCloseTo(1, 4);

      const vecC = [1, 0, 0];
      const vecD = [0, 1, 0]; // orthogonal, similarity should be 0
      expect(cosineSimilarity(vecC, vecD)).toBe(0);
    });

    it('returns 0 for length mismatches or empty vectors', () => {
      expect(cosineSimilarity([1, 2], [1, 2, 3])).toBe(0);
      expect(cosineSimilarity([], [])).toBe(0);
    });
  });

  describe('keywordSearch', () => {
    it('correctly ranks tips by keyword relevance', () => {
      const results = keywordSearch('AC thermostat');
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].score).toBeGreaterThan(0);
      // "Adjust AC thermostat by 1°C" should be at the top
      expect(results[0].title).toContain('AC');
    });

    it('returns all tips with low score for empty query', () => {
      const results = keywordSearch('');
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('searchTipsSemantically', () => {
    it('falls back to keyword search if Gemini API key is missing', async () => {
      vi.stubEnv('VITE_GEMINI_API_KEY', '');
      
      const results = await searchTipsSemantically('waste reduction compost');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].title).toBeDefined();
    });
  });
});
