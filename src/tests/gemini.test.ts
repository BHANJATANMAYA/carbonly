import { describe, it, expect, vi } from 'vitest';
import { streamCoachResponse } from '../lib/gemini';

describe('Gemini AI Coach Client', () => {
  it('correctly falls back to mock offline streaming when key is missing', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', '');

    const stream = streamCoachResponse('How do I reduce transport?', 'mock_context');
    
    const chunks: string[] = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }

    // Verify stream produced incremental responses
    expect(chunks.length).toBeGreaterThan(0);
    const finalResponse = chunks[chunks.length - 1];
    
    // Check that response contains transport tips
    expect(finalResponse.toLowerCase()).toContain('transport');
    expect(finalResponse.toLowerCase()).toContain('carpool');
  });

  it('provides relevant response for energy queries', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', '');

    const stream = streamCoachResponse('Tell me about AC and bulbs', 'mock_context');
    
    let finalResponse = '';
    for await (const chunk of stream) {
      finalResponse = chunk;
    }

    expect(finalResponse.toLowerCase()).toContain('led');
    expect(finalResponse.toLowerCase()).toContain('thermostat');
  });
});
