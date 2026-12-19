'use client';

import { useRef } from 'react';
import { MEDIA } from '@/lib/motion/media';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './Hero.module.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const TEXT = 'Chiaki Matsunaga';
const COPIES = 4;

// Motion settings
const BASE_SPEED = -30; // px/s：通常は左へ
const SCROLL_FACTOR = 0.18;
const MAX_SCROLL_SPEED = 650;
const DAMPING = 0.9;

export default function HeroMarquee() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const track = trackRef.current;
      const firstCopy = track?.firstElementChild;

      if (!root || !track || !firstCopy) return;

      const mm = gsap.matchMedia();

      mm.add(MEDIA.allowed, () => {
        let distance = 0;
        let position = 0;
        let scrollSpeed = 0;

        const setX = gsap.quickSetter(track, 'x', 'px');

        // 1セット分の文字幅を取得
        const updateDistance = () => {
          const width = firstCopy.getBoundingClientRect().width;

          if (width <= 0) return;

          if (distance === 0) {
            position = -width / 2;
          }

          distance = width;

          position = gsap.utils.wrap(-distance, 0, position);

          setX(position);
        };

        const resizeObserver = new ResizeObserver(updateDistance);

        resizeObserver.observe(firstCopy);
        updateDistance();

        // スクロール速度を取得
        const scrollTrigger = ScrollTrigger.create({
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',

          onUpdate: self => {
            // 下スクロール：負の速度
            // 上スクロール：正の速度
            scrollSpeed = gsap.utils.clamp(
              -MAX_SCROLL_SPEED,
              MAX_SCROLL_SPEED,
              -self.getVelocity() * SCROLL_FACTOR,
            );
          },
        });

        // 常時アニメーション
        const tick = (_time: number, deltaTime: number) => {
          if (distance <= 0) return;

          const seconds = Math.min(deltaTime / 1000, 0.05);

          // 基本速度 + スクロール速度
          position += (BASE_SPEED + scrollSpeed) * seconds;

          // 1セット分の幅で無限ループ
          position = gsap.utils.wrap(-distance, 0, position);

          setX(position);

          // スクロール停止後は通常速度へ戻す
          scrollSpeed *= Math.pow(DAMPING, deltaTime / 16.67);
        };

        const observer = new IntersectionObserver(([entry]) => {
          gsap.ticker.remove(tick);
          if (entry.isIntersecting) gsap.ticker.add(tick);
          else scrollSpeed = 0;
        });
        observer.observe(root);

        // Cleanup
        return () => {
          gsap.ticker.remove(tick);
          scrollTrigger.kill();
          observer.disconnect();
          resizeObserver.disconnect();
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className={styles.marquee} aria-hidden='true'>
      <div ref={trackRef} className={styles.marqueeTrack}>
        {Array.from({ length: COPIES }, (_, index) => (
          <span key={index} className={`displayLg ${styles.marqueeCopy}`}>
            {TEXT}
          </span>
        ))}
      </div>
    </div>
  );
}
