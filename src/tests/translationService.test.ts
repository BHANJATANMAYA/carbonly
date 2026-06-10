import { describe, it, expect, vi, beforeEach } from 'vitest';
import { translateText } from '../services/translationService';
import { translationCache } from '../utils/cache';

describe('Translation API Service', () => {
  beforeEach(() => {
    translationCache.clear();
    vi.restoreAllMocks();
  });

  it('degrades and returns original English text if no API key is set', async () => {
    // Ensure API key is missing
    vi.stubEnv('VITE_TRANSLATION_API_KEY', '');
    
    const text = 'Hello Planet';
    const translated = await translateText(text, 'hi');
    expect(translated).toBe(text);
  });

  it('returns original text if target language is English', async () => {
    const text = 'Hello Planet';
    const translated = await translateText(text, 'en');
    expect(translated).toBe(text);
  });

  it('uses cached translation if available', async () => {
    const originalText = 'Save Energy';
    const cachedTranslation = 'ऊर्जा बचाओ';
    
    // Seed cache
    translationCache.set('hi:Save Energy', cachedTranslation);

    const result = await translateText(originalText, 'hi');
    expect(result).toBe(cachedTranslation);
    // Fetch should not have been called since it was a cache hit
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
});
