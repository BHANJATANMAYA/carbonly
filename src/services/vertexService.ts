/**
 * Google Vertex AI / Google Generative AI Semantic Search Service.
 * Uses text-embedding-004 to rank carbon tips semantically based on user query.
 * Falls back to simple keyword relevance matching when keys are absent.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { CARBON_TIPS } from '../data/tips';
import type { CarbonTip } from '../data/tips';
import { vertexCache } from '../utils/cache';

// Cached embeddings of tips to avoid calling the API multiple times in a session
const tipEmbeddingsCache: Map<string, number[]> = new Map();

/**
 * Computes the cosine similarity between two vectors.
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length || vecA.length === 0) {
    return 0;
  }
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  if (normA === 0 || normB === 0) {
    return 0;
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Simple keyword search fallback when API keys are not available.
 */
export function keywordSearch(query: string): Array<CarbonTip & { score: number }> {
  const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  
  if (queryWords.length === 0) {
    return CARBON_TIPS.map(tip => ({ ...tip, score: 1 }));
  }

  const results = CARBON_TIPS.map((tip) => {
    let score = 0;
    const textContent = `${tip.title} ${tip.description} ${tip.category}`.toLowerCase();
    
    queryWords.forEach((word) => {
      if (textContent.includes(word)) {
        score += 1;
        // Boost score if keyword is in the title
        if (tip.title.toLowerCase().includes(word)) {
          score += 2;
        }
      }
    });

    return { ...tip, score };
  });

  // Filter out zero-score items unless they are all zero
  const scored = results.filter(item => item.score > 0);
  const finalResults = scored.length > 0 ? scored : results.map(t => ({ ...t, score: 0.1 }));
  
  return finalResults.sort((a, b) => b.score - a.score);
}

/**
 * Performs semantic search over carbon tips using Google's text-embedding-004.
 */
export async function searchTipsSemantically(query: string): Promise<Array<CarbonTip & { score: number }>> {
  if (!query || query.trim() === '') {
    return CARBON_TIPS.map(tip => ({ ...tip, score: 1 }));
  }

  const cacheKey = `search:${query}`;
  const cachedResult = vertexCache.get(cacheKey);
  if (cachedResult) {
    return cachedResult;
  }

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('VITE_GEMINI_API_KEY is not set. Falling back to keyword search.');
    return keywordSearch(query);
  }

  try {
    const ai = new GoogleGenerativeAI(apiKey);
    const embeddingModel = ai.getGenerativeModel({ model: 'text-embedding-004' });
    
    // Get embedding for query
    const queryEmbedResult = await embeddingModel.embedContent(query);
    const queryVector = queryEmbedResult.embedding?.values;
    
    if (!queryVector) {
      throw new Error('Failed to retrieve query embedding vector');
    }

    // Populate embeddings cache for all carbon tips if not already cached
    for (const tip of CARBON_TIPS) {
      if (!tipEmbeddingsCache.has(tip.id)) {
        const textToEmbed = `${tip.title}: ${tip.description}`;
        const tipEmbedResult = await embeddingModel.embedContent(textToEmbed);
        const tipVector = tipEmbedResult.embedding?.values;
        if (tipVector) {
          tipEmbeddingsCache.set(tip.id, tipVector);
        }
      }
    }

    // Calculate similarity for all tips
    const results = CARBON_TIPS.map((tip) => {
      const tipVector = tipEmbeddingsCache.get(tip.id);
      const score = tipVector ? cosineSimilarity(queryVector, tipVector) : 0;
      return { ...tip, score };
    });

    // Sort by descending score
    const sorted = results.sort((a, b) => b.score - a.score);
    vertexCache.set(cacheKey, sorted);
    return sorted;
  } catch (error) {
    console.error('Semantic search failed, falling back to keyword search:', error);
    return keywordSearch(query);
  }
}
