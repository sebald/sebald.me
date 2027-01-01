'use client';

import { useState } from 'react';

import { lightAt, scenes } from '@/app/_river/sky';

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const skies = [
  { name: 'Day', hour: 12, body: 'Golden sun' },
  { name: 'Dawn', hour: 7, body: 'Pale sun' },
  { name: 'Night', hour: 0, body: 'Amber crescent' },
  { name: 'Blue hour', hour: 18, body: 'White crescent' },
];

export function RiverSky() {
  const [hour, setHour] = useState(18);
  const [month, setMonth] = useState(3);
  const period = lightAt(hour, month);
  const sky = skies[period];
  const time = String(hour).padStart(2, '0') + ':00';
  return (
    <div className="grid gap-5">
      {/* oxlint-disable-next-line next/no-img-element -- Preserve the same pixel grid as the homepage canvas. */}
      <img
        src={scenes[period].src}
        width={480}
        height={160}
        loading="lazy"
        alt={sky.body + ' over Freiburg'}
        className="w-full [image-rendering:pixelated]"
      />
      <fieldset
        aria-label="Sky"
        className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground"
      >
        {[1, 0, 3, 2].map(index => (
          <button
            type="button"
            className="min-h-9 cursor-pointer underline-offset-4 hover:text-mist-50 aria-pressed:text-highlight aria-pressed:underline"
            key={index}
            aria-pressed={period === index}
            onClick={() => setHour(skies[index].hour)}
          >
            {skies[index].name}
          </button>
        ))}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-8">
        <label className="grid gap-2 text-sm">
          Freiburg time
          <input
            type="range"
            min={0}
            max={23}
            value={hour}
            aria-valuetext={time}
            onChange={event => setHour(Number(event.target.value))}
            className="w-full accent-mist-400"
          />
        </label>
        <label className="grid gap-2 text-sm">
          Month
          <input
            type="range"
            min={1}
            max={12}
            value={month}
            aria-valuetext={months[month - 1]}
            onChange={event => setMonth(Number(event.target.value))}
            className="w-full accent-mist-400"
          />
        </label>
      </div>
      <output className="text-sm text-mist-200">
        {months[month - 1]} · {time} · {sky.name} · {sky.body}
      </output>
    </div>
  );
}
