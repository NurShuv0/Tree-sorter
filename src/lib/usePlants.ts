import { useEffect, useState } from 'react';
import { plants as bundledPlants, type Plant } from '../data/plants';

export const DJANGO_API_URL =
  (import.meta.env.VITE_DJANGO_API_URL as string | undefined)?.replace(/\/+$/, '') ||
  (import.meta.env.DEV ? 'http://localhost:8000/api' : '');

// One request per page load, shared by every component that needs the catalogue.
let catalogPromise: Promise<Plant[]> | null = null;

function loadCatalog(): Promise<Plant[]> {
  if (!DJANGO_API_URL) {
    return Promise.resolve(bundledPlants);
  }
  if (!catalogPromise) {
    catalogPromise = fetch(`${DJANGO_API_URL}/garden/plants/`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data) => {
        if (!data?.success || !Array.isArray(data.plants) || data.plants.length === 0) {
          throw new Error('Empty plant catalogue');
        }
        return data.plants as Plant[];
      })
      .catch((err) => {
        // Allow a retry on the next mount, and keep the app usable meanwhile.
        catalogPromise = null;
        console.warn('[usePlants] Falling back to bundled plant data:', err?.message ?? err);
        return bundledPlants;
      });
  }
  return catalogPromise;
}

/**
 * Full plant catalogue from the Django API (the same source the Plants and
 * Plant Details pages use), so IDs stay consistent across the app. Starts with
 * the bundled plant list and falls back to it if the API is unavailable.
 */
export function usePlants(): { plants: Plant[]; isLoading: boolean } {
  const [plants, setPlants] = useState<Plant[]>(bundledPlants);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    loadCatalog().then((catalog) => {
      if (cancelled) return;
      setPlants(catalog);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { plants, isLoading };
}
