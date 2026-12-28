import React from 'react';
import { TALL } from './settings';

const CALM = '(prefers-reduced-motion: reduce)', TALL_CALM = TALL.split(',').map(q => `${q.trim()} and ${CALM}`).join(', ');

/* A real scene with the ninja in it, on an inner page. The picture is complete by itself; pages/home/house.ts lets him move.
   The scene a page opens with (eager) starts empty, because he comes in right away. People without films get the picture with him in it.
   Made by film-source/v6/places.py. When a scene changes, use a new folder name here, in public/_headers and in public/_routes.json. */
export const SCENES = '/home-v5';

type Props = { id: string; dir?: string; clips?: string; alt: string; m: [number, number]; eager?: boolean; sizes?: string; children?: React.ReactNode };
export const Scene: React.FC<Props> = ({ id, dir = SCENES, clips = 'in loop', alt, m, eager, sizes = '100vw', children }) => {
  const wide = `${dir}/${id}-w-1920.webp 1920w, ${dir}/${id}-w-2880.webp 2880w`, tall = `${dir}/${id}-p.webp`;
  return (
  <div className={`scene s-${id}`} data-room={id} data-dir={dir} data-clips={clips} data-first={eager || undefined} style={{ '--tall': `${m[0]} / ${m[1]}` } as React.CSSProperties}>
    <div className="set">
      <picture>
        {eager && <source media={TALL_CALM} srcSet={tall} width={m[0]} height={m[1]} />}
        {eager && <source media={CALM} srcSet={wide} sizes={sizes} />}
        <source media={TALL} srcSet={eager ? `${dir}/${id}-before-p.webp` : tall} width={m[0]} height={m[1]} />
        <img src={`${dir}/${id}-${eager ? 'before-w' : 'w-1920'}.webp`} srcSet={eager ? undefined : wide} sizes={eager ? undefined : sizes} width={1920} height={1200} alt={alt} loading={eager ? undefined : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
      </picture>
      {eager && <noscript><picture><source media={TALL} srcSet={tall} /><img src={`${dir}/${id}-w-1920.webp`} alt="" /></picture></noscript>}
      <div className="shots" aria-hidden="true" />
      {children}
      <button className="rest" aria-label="Pause the moving pictures" aria-pressed="false" />
    </div>
  </div>
  );
};
