import React from 'react';
import { TALL } from './settings';

/* A real scene with the ninja in it, on an inner page. The picture is complete by itself; pages/home/house.ts lets him move.
   Made by film-source/v6/places.py. When a scene changes, use a new folder name here, in public/_headers and in public/_routes.json. */
export const SCENES = '/home-v5';

type Props = { id: string; dir?: string; clips?: string; alt: string; m: [number, number]; eager?: boolean; sizes?: string; children?: React.ReactNode };
export const Scene: React.FC<Props> = ({ id, dir = SCENES, clips = 'in loop', alt, m, eager, sizes = '100vw', children }) => (
  <div className={`scene s-${id}`} data-room={id} data-dir={dir} data-clips={clips} style={{ '--tall': `${m[0]} / ${m[1]}` } as React.CSSProperties}>
    <div className="set">
      <picture>
        <source media={TALL} srcSet={`${dir}/${id}-p.webp`} width={m[0]} height={m[1]} />
        <img src={`${dir}/${id}-w-1920.webp`} srcSet={`${dir}/${id}-w-1920.webp 1920w, ${dir}/${id}-w-2880.webp 2880w`} sizes={sizes} width={1920} height={1200} alt={alt} loading={eager ? undefined : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
      </picture>
      <div className="shots" aria-hidden="true" />
      {children}
      <button className="rest" aria-label="Pause the moving pictures" aria-pressed="false" />
    </div>
  </div>
);
