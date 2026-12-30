'use client';

import React from 'react';
import {
  ArrowRight,
  Check,
  Circle,
  Database,
  Flame,
  Gauge,
  Headphones,
  Keyboard,
  Lightbulb,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Swords,
  Target,
  Volume2,
  X,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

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
  | 'panel-open'
  | 'database';

const ICON_MAP: Record<IconName, React.ComponentType<{ className?: string }>> = {
  play: Play,
  pause: Pause,
  rotate: RotateCcw,
  zap: Zap,
  flame: Flame,
  target: Target,
  headphones: Headphones,
  shuffle: Shuffle,
  gauge: Gauge,
  volume: Volume2,
  swords: Swords,
  check: Check,
  x: X,
  search: Search,
  'arrow-right': ArrowRight,
  lightbulb: Lightbulb,
  circle: Circle,
  keyboard: Keyboard,
  'panel-close': PanelLeftClose,
  'panel-open': PanelLeftOpen,
  database: Database
};

interface IconProps {
  name: IconName;
  className?: string;
}

export function Icon({ name, className }: IconProps) {
  const Comp = ICON_MAP[name];
  return <Comp className={cn('ico', className)} aria-hidden="true" />;
}
