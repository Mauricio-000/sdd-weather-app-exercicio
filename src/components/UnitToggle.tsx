import { memo } from 'react';
import type { Unit } from '../types/weather';

interface UnitToggleProps {
  unit: Unit;
  onUnitChange: (unit: Unit) => void;
}

function UnitToggle({ unit, onUnitChange }: UnitToggleProps) {
  return (
    <div
      aria-label="Unidade de temperatura"
      className="inline-flex rounded-lg bg-white/10 p-1"
      role="group"
    >
      {(['celsius', 'fahrenheit'] as const).map((option) => {
        const isActive = unit === option;
        const label = option === 'celsius' ? '°C' : '°F';

        return (
          <button
            aria-pressed={isActive}
            className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-accent-400 ${
              isActive ? 'bg-accent-500 text-white' : 'text-white/70 hover:text-white'
            }`}
            key={option}
            onClick={() => onUnitChange(option)}
            type="button"
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export default memo(UnitToggle);
