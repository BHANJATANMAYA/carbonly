/**
 * Google Maps Platform Service.
 * Retrieves nearby eco-friendly spots (recycling hubs, public transport, EV chargers).
 * Gracefully falls back to static curated points of interest if the Maps API is offline or unconfigured.
 */

import { safeRequest } from './apiClient';
import { mapsCache } from '../utils/cache';

export interface EcoLocation {
  id: string;
  name: string;
  type: 'ev_charger' | 'recycling' | 'organic_store' | 'transit_hub';
  address: string;
  lat: number;
  lng: number;
  rating?: number;
}

// Curated static locations to use as graceful fallback
const FALLBACK_LOCATIONS: EcoLocation[] = [
  {
    id: 'fb-1',
    name: 'GreenDrive Supercharger Station',
    type: 'ev_charger',
    address: '42 Eco Boulevard, Sector 5',
    lat: 12.9716,
    lng: 77.5946,
    rating: 4.8
  },
  {
    id: 'fb-2',
    name: 'Metropolis Public Recycling Center',
    type: 'recycling',
    address: '109 Waste-to-Worth Road',
    lat: 12.9802,
    lng: 77.5873,
    rating: 4.5
  },
  {
    id: 'fb-3',
    name: 'Nature Basket Organic Market',
    type: 'organic_store',
    address: 'Green Meadows Layout, Lane 2',
    lat: 12.9654,
    lng: 77.6011,
    rating: 4.2
  },
  {
    id: 'fb-4',
    name: 'Central Metro & Cycle Transit Terminal',
    type: 'transit_hub',
    address: 'Station Plaza, Town Center',
    lat: 12.9785,
    lng: 77.5902,
    rating: 4.7
  }
];

interface MapsNearbySearchResponse {
  results: Array<{
    place_id: string;
    name: string;
    vicinity: string;
    geometry: {
      location: {
        lat: number;
        lng: number;
      };
    };
    rating?: number;
    types?: string[];
  }>;
  status: string;
}

/**
 * Searches for eco-friendly spots near a given location.
 * Uses local fallbacks if the API key is not configured.
 */
export async function getNearbyEcoLocations(
  lat: number,
  lng: number,
  type?: 'ev_charger' | 'recycling' | 'organic_store' | 'transit_hub'
): Promise<EcoLocation[]> {
  const cacheKey = `${lat},${lng}:${type || 'all'}`;
  const cached = mapsCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const apiKey = import.meta.env.VITE_MAPS_API_KEY;
  if (!apiKey) {
    // Graceful degradation
    console.warn('VITE_MAPS_API_KEY is not set. Using curated local fallbacks.');
    return filterLocations(FALLBACK_LOCATIONS, type);
  }

  try {
    // Map internal types to Google Place Search keywords/types
    let keyword = 'eco-friendly';
    if (type === 'ev_charger') {
      keyword = 'electric vehicle charging station';
    } else if (type === 'recycling') {
      keyword = 'recycling center';
    } else if (type === 'organic_store') {
      keyword = 'organic grocery market';
    } else if (type === 'transit_hub') {
      keyword = 'metro train bus station';
    }

    // Google Maps Place Search API call via safeRequest client
    const radius = 5000; // 5km radius
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&keyword=${encodeURIComponent(keyword)}&key=${apiKey}`;

    const data = await safeRequest<MapsNearbySearchResponse>(url);

    if (data.status === 'OK' && data.results) {
      const parsed: EcoLocation[] = data.results.map((item) => ({
        id: item.place_id,
        name: item.name,
        type: type || determineType(item.types, item.name),
        address: item.vicinity,
        lat: item.geometry.location.lat,
        lng: item.geometry.location.lng,
        rating: item.rating
      }));

      mapsCache.set(cacheKey, parsed);
      return parsed;
    }
  } catch (error) {
    console.error('Maps API error. Falling back to static values:', error);
  }

  // Fallback if API fails or status is not OK
  return filterLocations(FALLBACK_LOCATIONS, type);
}

function filterLocations(list: EcoLocation[], type?: string): EcoLocation[] {
  if (!type) {
    return list;
  }
  return list.filter((item) => item.type === type);
}

function determineType(types?: string[], name?: string): EcoLocation['type'] {
  const lowerName = (name || '').toLowerCase();
  const typeStr = (types || []).join(' ');

  if (lowerName.includes('charge') || lowerName.includes('ev') || typeStr.includes('charging')) {
    return 'ev_charger';
  }
  if (lowerName.includes('recycle') || lowerName.includes('waste') || lowerName.includes('scrap')) {
    return 'recycling';
  }
  if (lowerName.includes('organic') || lowerName.includes('market') || lowerName.includes('grocer')) {
    return 'organic_store';
  }
  return 'transit_hub';
}
