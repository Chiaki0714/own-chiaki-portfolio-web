'use client';

import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import styles from './CTA.module.css';

gsap.registerPlugin(useGSAP);

type CTAProps = {
  contactHref?: string;
};

const MOTION = {
  followDuration: 0.22,
  enterDuration: 0.7,
  leaveDuration: 0.45,
  followEase: 'power3.out',
  enterEase: 'power3.out',
  leaveEase: 'power3.inOut',
} as const;

export default function CTA({ contactHref = '/contact' }: CTAProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const button = buttonRef.current;

      if (!section || !button) return;

      const mm = gsap.matchMedia();

      mm.add(
        '(min-width: 48rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          gsap.set(button, {
            x: 0,
            y: 0,
            scale: 0,
            autoAlpha: 0,
            transformOrigin: '50% 50%',
          });

          const smoothPointer = {
            x: 0,
            y: 0,
          };

          const xTo = gsap.quickTo(smoothPointer, 'x', {
            duration: MOTION.followDuration,
            ease: MOTION.followEase,
          });

          const yTo = gsap.quickTo(smoothPointer, 'y', {
            duration: MOTION.followDuration,
            ease: MOTION.followEase,
          });

          let active = false;
          let hasPointer = false;
          let pointerX = 0;
          let pointerY = 0;

          const show = () => {
            if (active) return;
            active = true;

            gsap.to(button, {
              scale: 1,
              autoAlpha: 1,
              duration: MOTION.enterDuration,
              ease: MOTION.enterEase,
              overwrite: 'auto',
            });
          };

          const hide = () => {
            if (!active) return;
            active = false;

            gsap.to(button, {
              scale: 0,
              autoAlpha: 0,
              duration: MOTION.leaveDuration,
              ease: MOTION.leaveEase,
              overwrite: 'auto',
            });
          };

          const isPointerOverCTA = (rect: DOMRect) => {
            const inBounds =
              pointerX >= rect.left &&
              pointerX < rect.right &&
              pointerY >= rect.top &&
              pointerY < rect.bottom;

            if (!inBounds) return false;

            const hit = document.elementFromPoint(pointerX, pointerY);

            return hit !== null && section.contains(hit);
          };

          const getButtonPosition = (rect: DOMRect) => {
            const width = button.offsetWidth;
            const height = button.offsetHeight;

            return {
              x: gsap.utils.clamp(
                0,
                Math.max(0, rect.width - width),
                smoothPointer.x - rect.left - width / 2,
              ),
              y: gsap.utils.clamp(
                0,
                Math.max(0, rect.height - height),
                smoothPointer.y - rect.top - height / 2,
              ),
            };
          };

          const update = () => {
            if (!hasPointer) return;

            const rect = section.getBoundingClientRect();

            if (!isPointerOverCTA(rect)) {
              hide();
              return;
            }

            if (!active) {
              gsap.killTweensOf(smoothPointer);

              smoothPointer.x = pointerX;
              smoothPointer.y = pointerY;

              show();
            }

            const { x, y } = getButtonPosition(rect);

            gsap.set(button, { x, y });
          };

          const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return;

            hasPointer = true;
            pointerX = event.clientX;
            pointerY = event.clientY;

            if (active) {
              xTo(pointerX);
              yTo(pointerY);
            } else {
              smoothPointer.x = pointerX;
              smoothPointer.y = pointerY;
            }
          };

          const onPointerLeave = () => {
            hasPointer = false;
            hide();
          };

          gsap.ticker.add(update);

          window.addEventListener('pointermove', onPointerMove, {
            passive: true,
          });
          document.addEventListener('pointerleave', onPointerLeave);
          window.addEventListener('blur', onPointerLeave);

          return () => {
            gsap.ticker.remove(update);

            window.removeEventListener('pointermove', onPointerMove);
            document.removeEventListener('pointerleave', onPointerLeave);
            window.removeEventListener('blur', onPointerLeave);

            gsap.killTweensOf(smoothPointer);
            gsap.killTweensOf(button);
          };
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className={styles.cta}
      aria-labelledby='cta-heading'
    >
      <div className={`container ${styles.container}`}>
        <div className={styles.inner}>
          <div className={styles.copy}>
            <div className={styles.content}>
              <h2 id='cta-heading' className={`headingLg ${styles.heading}`}>
                お気軽に
                <br className={styles.mobileBreak} />
                ご相談ください
              </h2>

              <p className={`bodyBase ${styles.body}`}>
                まだ具体的に決まっていない段階でも構いません。
                <br className={styles.desktopBreak} />
                制作やリニューアルについて、気になることがあれば、
                <br className={styles.desktopBreak} />
                お問い合わせフォームよりご連絡ください。
              </p>
            </div>

            {/* Decorative outline text */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src='/images/cta/lets-work-together.svg'
              alt=''
              aria-hidden='true'
              className={styles.display}
            />
          </div>

          <div className={styles.mobileButtonOuter}>
            <Link href={contactHref} className={`button ${styles.button}`}>
              Contact
              <span aria-hidden='true'>→</span>
            </Link>
          </div>
        </div>
      </div>

      <Link
        ref={buttonRef}
        href={contactHref}
        className={`button ${styles.button} ${styles.desktopButton}`}
      >
        Contact
        <span aria-hidden='true'>→</span>
      </Link>
    </section>
  );
}
