import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getNearbyEcoLocations } from '../services/mapsService';
import { mapsCache } from '../utils/cache';

describe('Google Maps Service', () => {
  beforeEach(() => {
    mapsCache.clear();
    vi.restoreAllMocks();
  });

  it('degrades to curated static locations when API key is missing', async () => {
    vi.stubEnv('VITE_MAPS_API_KEY', '');

    const locations = await getNearbyEcoLocations(12.9716, 77.5946);
    
    expect(locations.length).toBeGreaterThan(0);
    expect(locations[0]).toHaveProperty('name');
    expect(locations[0]).toHaveProperty('type');
    expect(locations[0]).toHaveProperty('lat');
  });

  it('correctly filters curated locations by type', async () => {
    vi.stubEnv('VITE_MAPS_API_KEY', '');

    const evChargers = await getNearbyEcoLocations(12.9716, 77.5946, 'ev_charger');
    const recyclingCenters = await getNearbyEcoLocations(12.9716, 77.5946, 'recycling');

    expect(evChargers.every((loc) => loc.type === 'ev_charger')).toBe(true);
    expect(recyclingCenters.every((loc) => loc.type === 'recycling')).toBe(true);
  });
});
