'use client';

import React from 'react';

export type IconName =
  | 'play'
  | 'pause'
  | 'rotate'
  | 'zap'
  | 'flame'
  | 'target'
  | 'headphones'
  | 'shuffle'
  | 'gauge'
  | 'volume'
  | 'swords'
  | 'check'
  | 'x'
  | 'search'
  | 'arrow-right'
  | 'lightbulb'
  | 'circle'
  | 'keyboard'
  | 'panel-close'
  | 'panel-open';

interface IconProps {
  name: IconName;
  className?: string;
}

export function Icon({ name, className = '' }: IconProps) {
  const cls = `ico ${className}`.trim();
  const base = {
    className: cls,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: name === 'check' || name === 'x' ? 2.2 : 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true
  };

  switch (name) {
    case 'play':
      return <svg {...base}><polygon points="6 3 20 12 6 21 6 3" /></svg>;
    case 'pause':
      return <svg {...base}><rect x="14" y="4" width="4" height="16" rx="1" /><rect x="6" y="4" width="4" height="16" rx="1" /></svg>;
    case 'rotate':
      return <svg {...base}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>;
    case 'zap':
      return <svg {...base}><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" /></svg>;
    case 'flame':
      return <svg {...base}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" /></svg>;
    case 'target':
      return <svg {...base}><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></svg>;
    case 'headphones':
      return <svg {...base}><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" /></svg>;
    case 'shuffle':
      return <svg {...base}><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" /><path d="m18 2 4 4-4 4" /><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" /><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" /><path d="m18 14 4 4-4 4" /></svg>;
    case 'gauge':
      return <svg {...base}><path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" /></svg>;
    case 'volume':
      return <svg {...base}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14" /></svg>;
    case 'swords':
      return <svg {...base}><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5" /><line x1="13" y1="19" x2="19" y2="13" /><line x1="16" y1="16" x2="20" y2="20" /><line x1="19" y1="21" x2="21" y2="19" /><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5" /><line x1="5" y1="14" x2="9" y2="18" /><line x1="7" y1="17" x2="4" y2="20" /><line x1="3" y1="19" x2="5" y2="21" /></svg>;
    case 'check':
      return <svg {...base}><path d="M20 6 9 17l-5-5" /></svg>;
    case 'x':
      return <svg {...base}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>;
    case 'search':
      return <svg {...base}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>;
    case 'arrow-right':
      return <svg {...base}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>;
    case 'lightbulb':
      return <svg {...base}><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" /></svg>;
    case 'circle':
      return <svg {...base}><circle cx="12" cy="12" r="9" /></svg>;
    case 'keyboard':
      return <svg {...base}><rect width="20" height="16" x="2" y="4" rx="2" /><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10" /></svg>;
    case 'panel-close':
      return <svg {...base}><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /><path d="m16 15-3-3 3-3" /></svg>;
    case 'panel-open':
      return <svg {...base}><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /><path d="m14 9 3 3-3 3" /></svg>;
  }
}
