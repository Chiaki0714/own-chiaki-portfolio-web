'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

type LenisProviderProps = Readonly<{
  children: React.ReactNode;
}>;

const MEDIA = {
  reducedMotion: '(prefers-reduced-motion: reduce)',
  finePointer: '(hover: hover) and (pointer: fine)',
} as const;

const LENIS_OPTIONS = {
  autoRaf: false,
  smoothWheel: true,
  lerp: 0.08,
  anchors: true,
} as const;

export default function LenisProvider({ children }: LenisProviderProps) {
  const pathname = usePathname();

  useEffect(() => {
    const motionQuery = window.matchMedia(MEDIA.reducedMotion);
    const pointerQuery = window.matchMedia(MEDIA.finePointer);

    let lenis: Lenis | null = null;

    const onScroll = () => {
      ScrollTrigger.update();
    };

    const onTick = (time: number) => {
      lenis?.raf(time * 1000);
    };

    const destroy = () => {
      if (!lenis) return;

      const instance = lenis;
      lenis = null;

      instance.off('scroll', onScroll);
      gsap.ticker.remove(onTick);
      instance.destroy();
    };

    const initialize = () => {
      const enabled = !motionQuery.matches && pointerQuery.matches;

      destroy();

      if (enabled) {
        lenis = new Lenis(LENIS_OPTIONS);
        lenis.on('scroll', onScroll);
        gsap.ticker.add(onTick);
      }

      ScrollTrigger.refresh();
    };

    initialize();

    motionQuery.addEventListener('change', initialize);
    pointerQuery.addEventListener('change', initialize);

    return () => {
      motionQuery.removeEventListener('change', initialize);
      pointerQuery.removeEventListener('change', initialize);
      destroy();
    };
  }, []);

  useEffect(() => {
    let frame1 = 0;
    let frame2 = 0;

    frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
    };
  }, [pathname]);

  return children;
}
