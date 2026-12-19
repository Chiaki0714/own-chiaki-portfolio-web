'use client';
import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MEDIA } from '@/lib/motion/media';
import { requestHitTest } from '@/lib/motion/pointer';
import styles from './RevealLayout.module.css';
gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function RevealLayout({
  children,
  bottom,
}: {
  children: ReactNode;
  bottom: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const root = rootRef.current,
        stage = stageRef.current,
        content = contentRef.current;
      if (!root || !stage || !content) return;
      const mm = gsap.matchMedia();
      mm.add(MEDIA.allowed, () => {
        let animation: gsap.core.Tween | undefined;
        let frame = 0;
        const reset = () => {
          animation?.scrollTrigger?.kill();
          animation?.kill();
          animation = undefined;
          delete root.dataset.reveal;
          stage.style.removeProperty('--offset');
        };
        const sync = () => {
          reset();
          const height = stage.offsetHeight;
          const available = Math.min(
            window.innerHeight,
            window.visualViewport?.height ?? Infinity,
          );
          if (
            height > available ||
            !height ||
            content.offsetHeight < window.innerHeight
          )
            return;
          root.dataset.reveal = 'true';
          animation = gsap.fromTo(
            stage,
            {
              '--offset': () =>
                getComputedStyle(root)
                  .getPropertyValue('--reveal-shift')
                  .trim(),
            },
            {
              '--offset': '0px',
              ease: 'none',
              onUpdate: requestHitTest,
              scrollTrigger: {
                trigger: content,
                start: 'bottom bottom',
                end: () => '+=' + stage.offsetHeight,
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        };
        const schedule = () => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(sync);
        };
        const observer = new ResizeObserver(schedule);
        observer.observe(stage);
        observer.observe(content);
        window.addEventListener('resize', schedule);
        window.visualViewport?.addEventListener('resize', schedule);
        return () => {
          observer.disconnect();
          window.removeEventListener('resize', schedule);
          window.visualViewport?.removeEventListener('resize', schedule);
          cancelAnimationFrame(frame);
          reset();
        };
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );
  return (
    <div ref={rootRef} className={styles.layout}>
      <div ref={contentRef} className={styles.content}>
        {children}
      </div>
      <div ref={stageRef} className={styles.stage}>
        {bottom}
      </div>
    </div>
  );
}
