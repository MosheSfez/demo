'use client';

import React from 'react';

const FLAKES = [
  { left: '5%', size: 4, delay: '0s', dur: '11s' },
  { left: '13%', size: 6, delay: '2s', dur: '13s' },
  { left: '24%', size: 3, delay: '4s', dur: '10s' },
  { left: '35%', size: 5, delay: '1s', dur: '12s' },
  { left: '47%', size: 4, delay: '3.5s', dur: '14s' },
  { left: '58%', size: 6, delay: '0.5s', dur: '11.5s' },
  { left: '69%', size: 4, delay: '2.8s', dur: '12.5s' },
  { left: '79%', size: 5, delay: '1.5s', dur: '10.8s' },
  { left: '88%', size: 3, delay: '4.2s', dur: '13.2s' },
  { left: '95%', size: 5, delay: '2.1s', dur: '11.8s' },
];

export default function OutdoorSnow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[11] overflow-hidden"
    >
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="animate-stage-snow absolute top-0 rounded-full bg-white/75"
          style={{
            left: f.left,
            width: `${f.size}px`,
            height: `${f.size}px`,
            animationDelay: f.delay,
            animationDuration: f.dur,
          }}
        />
      ))}
    </div>
  );
}
