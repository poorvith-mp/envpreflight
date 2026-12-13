'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { PauseIcon, PlayIcon } from '@hugeicons/core-free-icons';
import { checkPageSpeed, fallBackToStill, getDemoTier, subscribeDemoTier } from '@/lib/demo-media';
import { Icon } from './icon';
import { cn } from '@/lib/utils';

const STALL_MS = 30000;
const noop = () => () => {};

type Props = {
  demo: string;
  alt: string;
  /** Media query that picks the 780 x 1040 mobile cut; null keeps the 16:9 desktop cut everywhere. */
  mobileWhen?: string | null;
  className?: string;
};

// A product demo. The light and dark stills (docs/public/media) are both in the HTML and CSS shows the one for the
// theme (lazy, so the hidden one is never fetched); this keeps the static export free of hydration mismatches.
// Once the still has loaded, the 60 fps loop (also docs/public/media) fades in over it. Slow connections,
// reduced motion and the pause button keep the still.
export function DemoLoop({ demo, alt, mobileWhen = '(max-width: 639px)', className }: Props) {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const tier = useSyncExternalStore(subscribeDemoTier, getDemoTier, () => 'still' as const);
  const [paused, setPaused] = useState(false);
  const [stillDone, setStillDone] = useState(false);
  const [ready, setReady] = useState(false);
  const theme = resolvedTheme === 'dark' ? 'dark' : 'light';
  const file = (cut: string, t: string, kind: string) => `/media/${demo}/${cut}/${t}-${kind}.webp`;
  const playing = mounted && tier === 'loop' && !paused && stillDone;

  useEffect(() => { setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  useEffect(() => { setReady(false); }, [theme]);
  useEffect(() => {
    if (!playing || ready) return undefined;
    const timer = setTimeout(fallBackToStill, STALL_MS);
    return () => clearTimeout(timer);
  }, [playing, ready]);

  // The still may finish before hydration, when onLoad has no listener yet, so check `complete` as well.
  const onStill = useCallback(() => { checkPageSpeed(); setStillDone(true); }, []);
  const stillRef = useCallback((img: HTMLImageElement | null) => { if (img?.complete && img.naturalWidth) onStill(); }, [onStill]);

  const sources = (t: string, kind: string) => (
    <>
      {mobileWhen && <source media={mobileWhen} srcSet={file('mobile', t, kind)} width={780} height={1040} />}
    </>
  );

  return (
    <figure className={cn('demo-loop relative m-0 grid overflow-hidden', className)} data-ready={(playing && ready) || undefined}>
      {(['light', 'dark'] as const).map((t) => (
        <picture key={t} className={t === 'light' ? 'dark:hidden' : 'hidden dark:block'}>
          {sources(t, 'static')}
          <img ref={t === theme ? stillRef : undefined} src={file('desktop', t, 'static')} alt={alt} width={1440} height={810}
            loading="lazy" decoding="async" onLoad={t === theme ? onStill : undefined} />
        </picture>
      ))}
      {playing && (
        <picture key={theme}>
          {sources(theme, '60fps')}
          <img className="demo-loop-motion" src={file('desktop', theme, '60fps')} alt="" width={1440} height={810} decoding="async"
            onLoad={() => setReady(true)} onError={fallBackToStill} />
        </picture>
      )}
      {mounted && tier === 'loop' && (
        <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play demo' : 'Pause demo'} title={paused ? 'Play demo' : 'Pause demo'}
          className="absolute bottom-2 right-2 inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white opacity-75 backdrop-blur transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-brand">
          <Icon icon={paused ? PlayIcon : PauseIcon} size={14} />
        </button>
      )}
    </figure>
  );
}
