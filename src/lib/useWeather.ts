import { useState, useEffect } from 'react';
import { WeatherData, getSeason } from './recommendations';

export interface WeatherState {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
}

// Derive condition from WMO weather interpretation codes
function getCondition(wmoCode: number): WeatherData['condition'] {
  if (wmoCode === 0 || wmoCode === 1) return 'sunny';
  if (wmoCode === 2 || wmoCode === 3) return 'cloudy';
  if (wmoCode >= 51 && wmoCode <= 67) return 'rainy';
  if (wmoCode >= 71 && wmoCode <= 77) return 'stormy';
  if (wmoCode >= 80 && wmoCode <= 82) return 'rainy';
  if (wmoCode >= 95 && wmoCode <= 99) return 'stormy';
  return 'cloudy';
}

// Reverse geocode lat/lon to city name using Open-Meteo geocoding (no key)
async function getCityName(lat: number, lon: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    const city =
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.address?.county ||
      data.address?.state ||
      'Your Location';
    const country = data.address?.country_code?.toUpperCase() || '';
    return country ? `${city}, ${country}` : city;
  } catch {
    return 'Your Location';
  }
}

/**
 * Whether the user has already granted location access. Resolves false when
 * the Permissions API is unavailable, so callers fall back gracefully.
 */
async function hasGeolocationPermission(): Promise<boolean> {
  try {
    if (!navigator.permissions?.query) return false;
    const status = await navigator.permissions.query({ name: 'geolocation' });
    return status.state === 'granted';
  } catch {
    return false;
  }
}

interface UseWeatherOptions {
  /**
   * When false, live weather is only fetched if location access was already
   * granted — the browser permission prompt is never triggered. Useful for
   * pages (like Home) where a prompt on first visit would be intrusive.
   * Defaults to true.
   */
  requestPermission?: boolean;
}

export function useWeather({ requestPermission = true }: UseWeatherOptions = {}): WeatherState {
  const [state, setState] = useState<WeatherState>({
    weather: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    const update = (next: WeatherState) => {
      if (!cancelled) setState(next);
    };

    if (!navigator.geolocation) {
      update({ weather: null, loading: false, error: 'Geolocation is not supported by your browser.' });
      return;
    }

    const locate = () => navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Fetch real weather from Open-Meteo (completely free, no API key needed)
          const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
            `&current=temperature_2m,relative_humidity_2m,weather_code` +
            `&timezone=auto`
          );
          if (!weatherRes.ok) throw new Error('Weather fetch failed');
          const weatherJson = await weatherRes.json();

          const current = weatherJson.current;
          const temperature = Math.round(current.temperature_2m);
          const humidity = Math.round(current.relative_humidity_2m);
          const wmoCode: number = current.weather_code;
          const condition = getCondition(wmoCode);
          const month = new Date().getMonth();
          const season = getSeason(month);
          const location = await getCityName(latitude, longitude);

          update({
            weather: { temperature, humidity, condition, location, season },
            loading: false,
            error: null,
          });
        } catch {
          update({ weather: null, loading: false, error: 'Could not fetch live weather data. Please try again.' });
        }
      },
      (err) => {
        let message = 'Location access denied.';
        if (err.code === err.TIMEOUT) message = 'Location request timed out.';
        if (err.code === err.POSITION_UNAVAILABLE) message = 'Location unavailable.';
        update({ weather: null, loading: false, error: message });
      },
      { timeout: 10000, maximumAge: 300000 }
    );

    if (requestPermission) {
      locate();
    } else {
      hasGeolocationPermission().then((granted) => {
        if (granted) locate();
        else update({ weather: null, loading: false, error: null });
      });
    }

    return () => {
      cancelled = true;
    };
  }, [requestPermission]);

  return state;
}
