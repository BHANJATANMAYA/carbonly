/**
 * Google Cloud Translation API v2 client.
 * Translates carbon tips and chatbot responses into regional languages.
 * Gracefully falls back to English if the API key is not configured or fails.
 */

import { safeRequest } from './apiClient';
import { translationCache } from '../utils/cache';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'mr', name: 'मराठी (Marathi)' },
  { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', name: 'മലയാളம் (Malayalam)' },
];

interface TranslationResponse {
  data: {
    translations: Array<{
      translatedText: string;
      detectedSourceLanguage?: string;
    }>;
  };
}

/**
 * Translates a single text string into the target language.
 * Uses a caching layer to avoid redundant API calls.
 */
export async function translateText(text: string, targetLanguage: string): Promise<string> {
  if (!text || targetLanguage === 'en') {
    return text;
  }

  const cacheKey = `${targetLanguage}:${text}`;
  const cached = translationCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const apiKey = import.meta.env.VITE_TRANSLATION_API_KEY;
  if (!apiKey) {
    // Graceful degradation fallback
    console.warn('VITE_TRANSLATION_API_KEY is not set. Falling back to English text.');
    return text;
  }

  try {
    const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
    const result = await safeRequest<TranslationResponse>(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: text,
        target: targetLanguage,
        format: 'text',
      }),
    });

    const translatedText = result?.data?.translations?.[0]?.translatedText;
    if (translatedText) {
      translationCache.set(cacheKey, translatedText);
      return translatedText;
    }
  } catch (error) {
    console.error('Translation API error, falling back to English:', error);
  }

  return text;
}

/**
 * Helper to translate multiple items in batch
 */
export async function translateBatch(texts: string[], targetLanguage: string): Promise<string[]> {
  if (targetLanguage === 'en' || !texts.length) {
    return texts;
  }
  
  // Try to translate individually with cache first, then batch remaining
  const results: string[] = [];
  const uncachedIndexes: number[] = [];
  const uncachedTexts: string[] = [];

  texts.forEach((text, idx) => {
    const cached = translationCache.get(`${targetLanguage}:${text}`);
    if (cached) {
      results[idx] = cached;
    } else {
      uncachedIndexes.push(idx);
      uncachedTexts.push(text);
    }
  });

  if (uncachedTexts.length === 0) {
    return results;
  }

  const apiKey = import.meta.env.VITE_TRANSLATION_API_KEY;
  if (!apiKey) {
    // Fill uncached with original text
    uncachedIndexes.forEach((origIdx, listIdx) => {
      results[origIdx] = uncachedTexts[listIdx];
    });
    return results;
  }

  try {
    const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
    const response = await safeRequest<TranslationResponse>(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: uncachedTexts,
        target: targetLanguage,
        format: 'text',
      }),
    });

    const translations = response?.data?.translations || [];
    uncachedIndexes.forEach((origIdx, listIdx) => {
      const translatedVal = translations[listIdx]?.translatedText || uncachedTexts[listIdx];
      results[origIdx] = translatedVal;
      // cache it
      translationCache.set(`${targetLanguage}:${uncachedTexts[listIdx]}`, translatedVal);
    });
  } catch (error) {
    console.error('Batch translation failed, falling back to English:', error);
    uncachedIndexes.forEach((origIdx, listIdx) => {
      results[origIdx] = uncachedTexts[listIdx];
    });
  }

  return results;
}
