'use client';

import { useRef } from 'react';
import type { MouseEventHandler, ReactNode } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import styles from './Button.module.css';

import { MEDIA } from '@/lib/motion/media';
import { watchPointer, requestHitTest } from '@/lib/motion/pointer';
gsap.registerPlugin(useGSAP);
type BaseProps = {
  children: ReactNode;
  color?: 'default' | 'invert' | 'on-invert';
  className?: string;
};
type ButtonProps = BaseProps &
  (
    | {
        href: string;
        type?: never;
        disabled?: never;
        target?: '_self' | '_blank';
        rel?: string;
        onClick?: MouseEventHandler<HTMLAnchorElement>;
      }
    | {
        href?: never;
        type?: 'button' | 'submit' | 'reset';
        disabled?: boolean;
        target?: never;
        rel?: never;
        onClick?: MouseEventHandler<HTMLButtonElement>;
      }
  );

const MOTION = {
  duration: 0.6,
  ease: 'power2.inOut',
} as const;

export default function Button(props: ButtonProps) {
  const {
    children,
    color = 'default',
    className = '',
    disabled = false,
  } = props;
  const isLink = props.href !== undefined;
  const rootRef = useRef<HTMLAnchorElement | HTMLButtonElement>(null);

  const fillRef = useRef<HTMLSpanElement>(null);
  const textOverlayRef = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      const root = rootRef.current;
      const fill = fillRef.current;
      const textOverlay = textOverlayRef.current;

      if (!root || !fill || !textOverlay) return;

      const layers = [fill, textOverlay];
      const mm = gsap.matchMedia();

      mm.add(MEDIA.desktop, () => {
        let active = false;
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

        const stop = watchPointer((_, hit) => {
          setActive(
            !disabled && (root.matches(':focus-visible') || root.contains(hit)),
          );
        });
        root.addEventListener('focus', requestHitTest);
        root.addEventListener('blur', requestHitTest);
        const observer = new ResizeObserver(() => {
          measure();
          requestHitTest();
        });
        observer.observe(root);
        return () => {
          stop();
          observer.disconnect();
          root.removeEventListener('focus', requestHitTest);
          root.removeEventListener('blur', requestHitTest);
          gsap.killTweensOf(layers);
          gsap.set(layers, { clearProps: 'clipPath' });

          delete root.dataset.active;
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [disabled, isLink], revertOnUpdate: true },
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

  if (props.href !== undefined) {
    return (
      <Link
        ref={node => {
          rootRef.current = node;
        }}
        href={props.href}
        onClick={props.onClick}
        className={classes}
        target={props.target}
        rel={props.rel}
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
      type={props.type ?? 'button'}
      onClick={props.onClick}
      disabled={disabled}
    >
      {content}
    </button>
  );
}
