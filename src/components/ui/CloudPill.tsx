'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

interface CloudPillProps {
  children: React.ReactNode;
  className?: string;
}

/** Deterministic PRNG (Mulberry32) so each cloud has a unique, SSR-safe organic shape */
function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed: number) {
  let a = seed || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PixelPuff {
  x: number;
  w: number;
  h: number;
  hasCap: boolean;
  capOffset: number;
}

/**
 * Crisp stepped Pixel-Art Cloud SVG container on a 4px pixel grid.
 * Each instance gets an organic, asymmetric pixel silhouette so no two clouds look identical.
 */
export function CloudPill({ children, className = '' }: CloudPillProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const id = useId();
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.ceil(rect.width);
      const h = Math.ceil(rect.height);
      setSize(prev => (prev.w === w && prev.h === h ? prev : { w, h }));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const p = 4; // 4px pixel unit
  const snap = (v: number) => Math.max(p, Math.round(v / p) * p);

  const sidePad = p * 2;
  const topPad = p * 3;
  const bodyW = snap(Math.max(size.w + sidePad * 2, p * 20));
  const bodyH = snap(Math.max(size.h + p, p * 9));
  const svgW = bodyW;
  const svgH = topPad + bodyH + p;

  const { puffs, leftEar, rightEar, wispSide, floatDuration, floatDelay } = useMemo(() => {
    const rand = makeRng(hashString(`${id}-${Math.round(bodyW / 16)}`));
    const innerStart = p * 3;
    const innerEnd = bodyW - p * 3;
    const usable = Math.max(p * 8, innerEnd - innerStart);

    const list: PixelPuff[] = [];
    const puffCount = bodyW < 130 ? 2 : bodyW < 230 ? 3 : 4;
    const peakIdx = Math.floor(rand() * puffCount);

    let cursor = innerStart + snap(rand() * p * 2);
    for (let i = 0; i < puffCount; i++) {
      const remaining = innerEnd - cursor;
      if (remaining < p * 4) break;

      const avgSpan = usable / puffCount;
      const wRaw = avgSpan * (0.65 + rand() * 0.55);
      const w = Math.min(remaining, Math.max(p * 4, snap(wRaw)));
      const isPeak = i === peakIdx;
      const h = isPeak ? p * 2 : rand() > 0.45 ? p * 2 : p;
      const hasCap = isPeak || (h >= p * 2 && w >= p * 6 && rand() > 0.55);
      const capOffset = rand() > 0.5 ? p : p * 2;

      list.push({ x: cursor, w, h, hasCap, capOffset });

      // Slight random overlap or tiny 1-pixel valley between puffs
      const gap = rand() > 0.5 ? -p : rand() > 0.6 ? p : 0;
      cursor += w + gap;
    }

    return {
      puffs: list,
      leftEar: rand() > 0.45,
      rightEar: rand() > 0.45,
      wispSide: rand() > 0.5 ? 'left' : 'right',
      floatDuration: `${(4.4 + rand() * 2.2).toFixed(2)}s`,
      floatDelay: `-${(rand() * 4).toFixed(2)}s`
    };
  }, [id, bodyW]);

  return (
    <div
      ref={wrapRef}
      className={`svg-cloud-pill ${className}`}
      style={
        {
          '--cloud-dur': floatDuration,
          '--cloud-delay': floatDelay
        } as React.CSSProperties
      }
    >
      {size.w > 0 && (
        <svg
          aria-hidden="true"
          width={svgW}
          height={svgH}
          viewBox={`0 0 ${svgW} ${svgH}`}
          shapeRendering="crispEdges"
          className="svg-cloud-bg"
          style={{
            left: -sidePad,
            top: -topPad
          }}
        >
          {/* Soft stepped pixel drop shadow */}
          <g className="svg-cloud-drop" transform={`translate(0, ${p})`}>
            <rect x={p * 2} y={topPad} width={bodyW - p * 4} height={bodyH} />
            <rect x={p} y={topPad + p} width={bodyW - p * 2} height={bodyH - p * 2} />
            <rect x={0} y={topPad + p * 2} width={bodyW} height={bodyH - p * 4} />
          </g>

          {/* Main crisp asymmetric pixel cloud body */}
          <g className="svg-cloud-body">
            {/* Organic asymmetric top puffs */}
            {puffs.map((pf, idx) => (
              <React.Fragment key={idx}>
                <rect x={pf.x} y={topPad - pf.h} width={pf.w} height={pf.h + p} />
                {pf.hasCap && pf.w >= p * 5 && (
                  <rect
                    x={pf.x + pf.capOffset}
                    y={topPad - pf.h - p}
                    width={Math.max(p * 2, pf.w - pf.capOffset - p)}
                    height={p}
                  />
                )}
              </React.Fragment>
            ))}

            {/* Stepped pixel capsule */}
            <rect x={p * 2} y={topPad} width={bodyW - p * 4} height={bodyH} />
            <rect x={p} y={topPad + p} width={bodyW - p * 2} height={bodyH - p * 2} />
            <rect x={0} y={topPad + p * 2} width={bodyW} height={bodyH - p * 4} />

            {/* Subtle asymmetric side puffs for fluffier look */}
            {leftEar && <rect x={-p} y={topPad + p * 3} width={p} height={Math.max(p * 2, bodyH - p * 6)} />}
            {rightEar && (
              <rect x={bodyW} y={topPad + p * 3} width={p} height={Math.max(p * 2, bodyH - p * 6)} />
            )}

            {/* Tiny trailing pixel wisp on bottom edge */}
            {wispSide === 'left' ? (
              <rect x={p * 4} y={topPad + bodyH} width={p * 3} height={p} />
            ) : (
              <rect x={bodyW - p * 7} y={topPad + bodyH} width={p * 3} height={p} />
            )}
          </g>

          {/* Crisp 1-pixel stepped underside cloud shade */}
          <g className="svg-cloud-shade">
            <rect x={p * 2} y={topPad + bodyH - p} width={bodyW - p * 4} height={p} />
            <rect x={p} y={topPad + bodyH - p * 2} width={p} height={p} />
            <rect x={bodyW - p * 2} y={topPad + bodyH - p * 2} width={p} height={p} />
          </g>
        </svg>
      )}
      <div className="svg-cloud-content">{children}</div>
    </div>
  );
}
