import type { WeatherInfo } from './types';

export async function getWeather(): Promise<WeatherInfo> {
  // Try wttr.in — free, no API key needed
  try {
    const res = await fetch(
      `https://wttr.in?format=j1&lang=zh`,
      { signal: AbortSignal.timeout(5000), cache: 'no-store' }
    );

    if (!res.ok) throw new Error('Weather API failed');

    const data = await res.json();
    const current = data.current_condition[0];
    const nearest = data.nearest_area[0];

    return {
      condition: current.lang_zh
        ? current.lang_zh[0].value
        : current.weatherDesc[0].value,
      temp: parseInt(current.temp_C),
      city: nearest.areaName?.[0]?.value || '未知城市',
      icon: current.weatherDesc[0].value,
    };
  } catch {
    // Fallback when weather API is unavailable
    return {
      condition: '未知天气',
      temp: 20,
      city: '你的城市',
      icon: 'cloud',
    };
  }
}
