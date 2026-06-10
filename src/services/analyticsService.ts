/**
 * Google Cloud Natural Language API & Firestore REST Analytics service.
 * Classifies query intent and logs background analytics events without affecting the UI.
 * Gracefully degrades with offline/mock fallbacks.
 */

import { safeRequest } from './apiClient';

export interface AnalyticsEvent {
  eventId: string;
  eventType: string;
  timestamp: string;
  userId?: string;
  meta: Record<string, any>;
}

export interface IntentAnalysis {
  category: 'transport' | 'electricity' | 'food' | 'waste' | 'general';
  sentimentScore: number; // between -1 and 1
  sentimentMagnitude: number;
}

function matchesKeywords(text: string, keywords: string[]): boolean {
  const words = text.toLowerCase().split(/[^a-z0-9]+/);
  return keywords.some((keyword) => {
    if (keyword.includes(' ')) {
      return text.toLowerCase().includes(keyword.toLowerCase());
    }
    return words.includes(keyword);
  });
}

/**
 * Keyword-based fallback for intent classification when API keys are not available.
 */
export function classifyIntentHeuristic(text: string): IntentAnalysis {
  const lowerText = text.toLowerCase();
  
  let category: IntentAnalysis['category'] = 'general';
  
  if (
    matchesKeywords(lowerText, [
      'waste', 'trash', 'garbage', 'plastic', 'plastics', 'recycle', 
      'recycling', 'compost', 'composting', 'landfill', 'landfills'
    ])
  ) {
    category = 'waste';
  } else if (
    matchesKeywords(lowerText, [
      'ac', 'electricity', 'power', 'bulb', 'bulbs', 'appliance', 
      'appliances', 'led', 'leds', 'heater', 'heaters', 'energy'
    ])
  ) {
    category = 'electricity';
  } else if (
    matchesKeywords(lowerText, [
      'car', 'cars', 'bike', 'bikes', 'bus', 'buses', 'metro', 'metros', 
      'flight', 'flights', 'travel', 'drive', 'drives', 'transport', 
      'commute', 'commutes', 'vehicle', 'vehicles'
    ])
  ) {
    category = 'transport';
  } else if (
    matchesKeywords(lowerText, [
      'food', 'foods', 'meat', 'meats', 'diet', 'diets', 'vegan', 
      'veg', 'meal', 'meals', 'eat', 'eats', 'eating', 'produce'
    ])
  ) {
    category = 'food';
  }

  // Simple heuristic for sentiment: look for positive vs negative words
  let sentimentScore = 0;
  const positiveWords = ['good', 'great', 'awesome', 'reducing', 'save', 'easy', 'happy', 'green', 'sustainable'];
  const negativeWords = ['bad', 'hard', 'difficult', 'wasteful', 'pollute', 'heavy', 'sad', 'lazy', 'expensive'];
  
  positiveWords.forEach((word) => {
    if (lowerText.includes(word)) {
      sentimentScore += 0.2;
    }
  });
  
  negativeWords.forEach((word) => {
    if (lowerText.includes(word)) {
      sentimentScore -= 0.2;
    }
  });

  return {
    category,
    sentimentScore: Math.max(-1, Math.min(1, sentimentScore)),
    sentimentMagnitude: Math.abs(sentimentScore)
  };
}

/**
 * Uses Google Cloud Natural Language API to analyze user query sentiment & intent.
 */
export async function analyzeQueryIntent(text: string): Promise<IntentAnalysis> {
  const apiKey = import.meta.env.VITE_NATURAL_LANGUAGE_API_KEY;
  
  if (!apiKey) {
    return classifyIntentHeuristic(text);
  }

  try {
    const url = `https://language.googleapis.com/v1/documents:analyzeSentiment?key=${apiKey}`;
    const result = await safeRequest<{
      documentSentiment: {
        score: number;
        magnitude: number;
      };
    }>(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        document: {
          type: 'PLAIN_TEXT',
          content: text,
        },
        encodingType: 'UTF8',
      }),
    });

    // Extract sentiment
    const score = result?.documentSentiment?.score ?? 0;
    const magnitude = result?.documentSentiment?.magnitude ?? 0;

    // Use heuristics for the category since it is lightweight and accurate for domain
    const { category } = classifyIntentHeuristic(text);

    return {
      category,
      sentimentScore: score,
      sentimentMagnitude: magnitude,
    };
  } catch (error) {
    console.error('Natural Language API error, falling back to heuristics:', error);
    return classifyIntentHeuristic(text);
  }
}

/**
 * Logs an event asynchronously to Firestore via REST API (fail-silent design).
 */
export async function logAnalyticsEvent(
  eventType: string,
  meta: Record<string, any> = {},
  userId?: string
): Promise<void> {
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  
  const event: AnalyticsEvent = {
    eventId: `evt_${Math.random().toString(36).substring(2, 11)}`,
    eventType,
    timestamp: new Date().toISOString(),
    userId,
    meta,
  };

  // Safe fallback to console/local logging
  console.log(`[Analytics Service Log]:`, event);

  if (!projectId) {
    return;
  }

  try {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/analytics`;
    
    // Map JSON parameters to Firestore REST API fields structure
    const body = {
      fields: {
        eventId: { stringValue: event.eventId },
        eventType: { stringValue: event.eventType },
        timestamp: { stringValue: event.timestamp },
        userId: { stringValue: event.userId || 'anonymous' },
        meta: {
          mapValue: {
            fields: Object.keys(event.meta).reduce((acc, key) => {
              const val = event.meta[key];
              acc[key] = typeof val === 'number'
                ? { doubleValue: val }
                : { stringValue: String(val) };
              return acc;
            }, {} as Record<string, any>)
          }
        }
      }
    };

    // Fail-silent async fire-and-forget request
    safeRequest(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }).catch((e) => {
      // Catch silently to never disrupt the user experience
      console.warn('Analytics Firestore REST log failed silently:', e);
    });
  } catch (_e) {
    // Ignore all errors to prevent crash
  }
}
