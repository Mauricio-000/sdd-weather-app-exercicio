import { memo } from 'react';

interface WeatherIconProps {
  code: number;
  accessibleLabel: string;
  size?: 'small' | 'large';
}

const iconByCode: Record<number, string> = {
  0: '☀️',
  1: '🌤️',
  2: '⛅',
  3: '☁️',
  45: '🌫️',
  48: '🌫️',
  51: '🌦️',
  53: '🌦️',
  55: '🌧️',
  56: '🌧️❄️',
  57: '🌧️❄️',
  61: '🌧️',
  63: '🌧️',
  65: '🌧️',
  66: '🌧️❄️',
  67: '🌧️❄️',
  71: '🌨️',
  73: '🌨️',
  75: '❄️',
  77: '❄️',
  80: '🌦️',
  81: '🌧️',
  82: '⛈️',
  85: '🌨️',
  86: '🌨️',
  95: '⛈️',
  96: '⛈️',
  99: '⛈️',
};

function WeatherIcon({ code, accessibleLabel, size = 'small' }: WeatherIconProps) {
  return (
    <span
      aria-label={accessibleLabel}
      className={size === 'large' ? 'text-7xl' : 'text-3xl'}
      role="img"
    >
      {iconByCode[code] ?? '🌡️'}
    </span>
  );
}

export default memo(WeatherIcon);
