'use client';

import { useRef } from 'react';
import type { ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import styles from './RevealLayout.module.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

type RevealLayoutProps = {
  children: ReactNode;
  bottom: ReactNode;
};

export default function RevealLayout({ children, bottom }: RevealLayoutProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const spacer = spacerRef.current;
      const stage = stageRef.current;

      if (!root || !spacer || !stage) return;

      const updateHeight = () => {
        const height = stage.offsetHeight;

        if (Math.abs(spacer.offsetHeight - height) > 1) {
          spacer.style.height = `${height}px`;
        }
      };

      updateHeight();

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const getShift = () => {
          const value =
            getComputedStyle(root).getPropertyValue('--reveal-shift');

          return parseFloat(value) || 0;
        };

        // CTA + Footer move upward during reveal.
        const animation = gsap.fromTo(
          stage,
          {
            y: () => getShift(),
          },
          {
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: spacer,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );

        return () => {
          animation.kill();
          gsap.set(stage, {
            clearProps: 'transform',
          });
        };
      });

      const observer = new ResizeObserver(() => {
        const previousHeight = spacer.offsetHeight;

        updateHeight();

        if (Math.abs(spacer.offsetHeight - previousHeight) > 1) {
          ScrollTrigger.refresh();
        }
      });

      observer.observe(stage);

      ScrollTrigger.refresh();

      return () => {
        observer.disconnect();
        mm.revert();
        spacer.style.height = '';
      };
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className={styles.layout}>
      <div className={styles.content}>{children}</div>

      <div ref={spacerRef} className={styles.spacer} aria-hidden='true' />

      <div ref={stageRef} className={styles.stage}>
        {bottom}
      </div>
    </div>
  );
}
