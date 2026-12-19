'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { MEDIA } from '@/lib/motion/media';
import { watchPointer, requestHitTest } from '@/lib/motion/pointer';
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

      mm.add(MEDIA.desktop, () => {
        const opts = {
          duration: MOTION.followDuration,
          ease: MOTION.followEase,
        };
        const xTo = gsap.quickTo(button, 'x', opts);
        const yTo = gsap.quickTo(button, 'y', opts);
        let active = false;
        section.dataset.follow = 'true';
        gsap.set(button, { opacity: 0, scale: 0 });
        const hide = () => {
          if (!active) return;
          active = false;
          button.style.pointerEvents = 'none';
          gsap.to(button, {
            scale: 0,
            opacity: 0,
            duration: MOTION.leaveDuration,
            ease: MOTION.leaveEase,
            overwrite: 'auto',
          });
        };
        const focus = () => {
          if (!button.matches(':focus-visible')) return;
          hide();
          xTo.tween.pause();
          yTo.tween.pause();
        };
        const stop = watchPointer((point, hit) => {
          if (button.matches(':focus-visible')) return focus();
          if (!point || !section.contains(hit)) return hide();
          const rect = section.getBoundingClientRect();
          const x = gsap.utils.clamp(
            0,
            Math.max(0, rect.width - button.offsetWidth),
            point.x - rect.left - button.offsetWidth / 2,
          );
          const y = gsap.utils.clamp(
            0,
            Math.max(0, rect.height - button.offsetHeight),
            point.y - rect.top - button.offsetHeight / 2,
          );
          if (active) {
            xTo(x);
            yTo(y);
            return;
          }
          active = true;
          button.style.pointerEvents = 'auto';
          xTo(x, x);
          yTo(y, y);
          gsap.set(button, { x, y });
          gsap.to(button, {
            scale: 1,
            opacity: 1,
            duration: MOTION.enterDuration,
            ease: MOTION.enterEase,
            overwrite: 'auto',
          });
        });
        button.addEventListener('focus', focus);
        button.addEventListener('blur', requestHitTest);
        return () => {
          stop();
          button.removeEventListener('focus', focus);
          button.removeEventListener('blur', requestHitTest);
          delete section.dataset.follow;
          gsap.killTweensOf(button);
          gsap.set(button, { clearProps: 'transform,opacity,pointerEvents' });
        };
      });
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
      <div className='container'>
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
