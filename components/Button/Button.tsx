'use client';

import { useRef } from 'react';
import type { MouseEventHandler, ReactNode } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import styles from './Button.module.css';

gsap.registerPlugin(useGSAP);

type ButtonProps = {
  children: ReactNode;
  color?: 'default' | 'invert' | 'on-invert';
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  className?: string;
  target?: '_self' | '_blank';
  rel?: string;
};

const MOTION = {
  duration: 0.6,
  ease: 'power2.inOut',
} as const;

export default function Button({
  children,
  color = 'default',
  href,
  type = 'button',
  onClick,
  disabled = false,
  className = '',
  target,
  rel,
}: ButtonProps) {
  const rootRef = useRef<HTMLAnchorElement | HTMLButtonElement>(null);

  const fillRef = useRef<HTMLSpanElement>(null);
  const textOverlayRef = useRef<HTMLSpanElement>(null);
  const disabledRef = useRef(disabled);

  disabledRef.current = disabled;

  useGSAP(
    () => {
      const root = rootRef.current;
      const fill = fillRef.current;
      const textOverlay = textOverlayRef.current;

      if (!root || !fill || !textOverlay) return;

      const layers = [fill, textOverlay];
      const mm = gsap.matchMedia();

      mm.add(
        '(min-width: 48rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          let active = false;
          let hasPointer = false;
          let pointerX = 0;
          let pointerY = 0;

          let start = '';
          let center = '';
          let end = '';

          // 円の半径を固定して、中心位置だけを動かす
          const measure = () => {
            const { width, height } = root.getBoundingClientRect();

            const radius = Math.hypot(width / 2, height / 2) + 2;

            const circle = (x: number) => `circle(${radius}px at ${x}px 50%)`;

            start = circle(-radius);
            center = circle(width / 2);
            end = circle(width + radius);

            if (!gsap.isTweening(fill)) {
              gsap.set(layers, {
                clipPath: active ? center : start,
              });
            }
          };

          measure();

          // ホバー状態に応じて円を左右に移動
          const setActive = (next: boolean) => {
            if (active === next) return;

            active = next;
            root.dataset.active = String(next);

            gsap.to(layers, {
              clipPath: next ? center : end,
              duration: MOTION.duration,
              ease: MOTION.ease,
              overwrite: 'auto',

              onComplete: () => {
                // 右に抜け切ったら、見えない位置で左へ戻す
                if (!active) {
                  gsap.set(layers, { clipPath: start });
                }
              },
            });
          };

          // マウス移動だけでなくスクロール中も判定
          const update = () => {
            if (disabledRef.current) {
              setActive(false);
              return;
            }

            if (document.activeElement === root) {
              setActive(true);
              return;
            }

            if (!hasPointer) {
              setActive(false);
              return;
            }

            const rect = root.getBoundingClientRect();

            const inside =
              pointerX >= rect.left &&
              pointerX < rect.right &&
              pointerY >= rect.top &&
              pointerY < rect.bottom;

            if (!inside) {
              setActive(false);
              return;
            }

            const hit = document.elementFromPoint(pointerX, pointerY);

            setActive(hit !== null && root.contains(hit));
          };

          const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return;

            hasPointer = true;
            pointerX = event.clientX;
            pointerY = event.clientY;

            update();
          };

          const onPointerExit = () => {
            hasPointer = false;
            update();
          };

          gsap.ticker.add(update);

          window.addEventListener('pointermove', onPointerMove, {
            passive: true,
          });

          document.addEventListener('pointerleave', onPointerExit);

          window.addEventListener('blur', onPointerExit);

          root.addEventListener('focus', update);
          root.addEventListener('blur', update);

          const resizeObserver = new ResizeObserver(measure);
          resizeObserver.observe(root);

          return () => {
            resizeObserver.disconnect();
            gsap.ticker.remove(update);

            window.removeEventListener('pointermove', onPointerMove);

            document.removeEventListener('pointerleave', onPointerExit);

            window.removeEventListener('blur', onPointerExit);

            root.removeEventListener('focus', update);
            root.removeEventListener('blur', update);

            gsap.killTweensOf(layers);
            gsap.set(layers, { clearProps: 'clipPath' });

            delete root.dataset.active;
          };
        },
      );

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  const classes = [styles.button, 'button', styles[color], className]
    .filter(Boolean)
    .join(' ');

  const buttonText = (
    <>
      <span className={styles.label}>{children}</span>
      <span className={styles.arrow} aria-hidden='true'>
        →
      </span>
    </>
  );

  const content = (
    <>
      <span ref={fillRef} className={styles.fill} aria-hidden='true' />

      <span className={styles.content}>{buttonText}</span>

      <span
        ref={textOverlayRef}
        className={`${styles.content} ${styles.contentOverlay}`}
        aria-hidden='true'
      >
        {buttonText}
      </span>
    </>
  );

  if (href && !disabled) {
    return (
      <Link
        ref={node => {
          rootRef.current = node;
        }}
        href={href}
        className={classes}
        target={target}
        rel={rel}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={node => {
        rootRef.current = node;
      }}
      className={classes}
      type={type}
      onClick={onClick}
      disabled={disabled}
    >
      {content}
    </button>
  );
}
