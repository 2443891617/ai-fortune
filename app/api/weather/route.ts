import { NextResponse } from 'next/server';
import { getWeather } from '@/lib/weather';

export async function GET() {
  try {
    const weather = await getWeather();
    return NextResponse.json(weather);
  } catch {
    return NextResponse.json(
      { condition: '未知天气', temp: 20, city: '你的城市', icon: 'cloud' }
    );
  }
}
