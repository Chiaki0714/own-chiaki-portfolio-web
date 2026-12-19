import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Work } from '@/data/works';
import { MEDIA } from '@/lib/motion/media';
import { watchPointer, requestHitTest } from '@/lib/motion/pointer';
gsap.registerPlugin(useGSAP);
const MOTION = {
  followDuration: 0.45,
  enterDuration: 0.8,
  leaveDuration: 0.45,
  switchDuration: 0.7,
  switchEase: 'power3.inOut',
  enterEase: 'power3.out',
  leaveEase: 'power3.in',
} as const;

export function useWorksPreview(works: Work[]) {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  useGSAP(
    () => {
      const list = listRef.current;
      const preview = previewRef.current;
      const card = cardRef.current;
      const slides = slideRefs.current.slice(0, works.length);

      if (!list || !preview || !card || !works.length) return;

      if (slides.length !== works.length || slides.some(slide => !slide)) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MEDIA.preview, () => {
        const items = Array.from(
          list.querySelectorAll<HTMLAnchorElement>('[data-work-index]'),
        );

        let activeIndex = -1;
        let switchTimeline: gsap.core.Timeline | null = null;

        let pointerX = 0,
          pointerY = 0;
        const opts = { duration: MOTION.followDuration, ease: 'power3.out' };
        const xTo = gsap.quickTo(preview, 'x', opts);
        const yTo = gsap.quickTo(preview, 'y', opts);
        // Active item
        // -------------------------

        const setActiveItem = (index: number) => {
          items.forEach((item, itemIndex) => {
            if (itemIndex === index) {
              item.dataset.active = 'true';
            } else {
              delete item.dataset.active;
            }
          });
        };

        // -------------------------
        // Initial state
        // -------------------------

        gsap.set(preview, {
          autoAlpha: 0,
          xPercent: -50,
          yPercent: -50,
        });

        gsap.set(card, {
          scale: 0.05,
          transformOrigin: '50% 50%',
        });

        gsap.set(slides, {
          autoAlpha: 0,
          yPercent: 0,
          zIndex: 0,
        });

        // -------------------------
        // Deactivate preview
        // -------------------------

        const deactivate = () => {
          if (activeIndex === -1) return;

          activeIndex = -1;
          setActiveItem(-1);

          switchTimeline?.kill();
          xTo.tween.pause();
          yTo.tween.pause();

          gsap.to(card, {
            scale: 0.05,
            duration: MOTION.leaveDuration,
            ease: MOTION.leaveEase,
            overwrite: 'auto',
          });

          gsap.to(preview, {
            autoAlpha: 0,
            duration: MOTION.leaveDuration,
            ease: 'power3.in',
            overwrite: 'auto',
          });
        };

        // -------------------------
        // Activate / switch preview
        // -------------------------

        const activate = (nextIndex: number) => {
          if (nextIndex === activeIndex) return;

          const nextSlide = slides[nextIndex];
          if (!nextSlide) return;

          // First hover: scale from center
          if (activeIndex === -1) {
            switchTimeline?.kill();

            xTo.tween.pause();
            yTo.tween.pause();

            gsap.killTweensOf(card);
            gsap.killTweensOf(preview, 'opacity,visibility');
            gsap.killTweensOf(slides);

            gsap.set(preview, {
              x: pointerX,
              y: pointerY,
              autoAlpha: 1,
            });

            gsap.set(card, {
              scale: 0.05,
            });

            gsap.set(slides, {
              autoAlpha: 0,
              yPercent: 0,
              zIndex: 0,
            });

            gsap.set(nextSlide, {
              autoAlpha: 1,
              yPercent: 0,
              zIndex: 1,
            });

            gsap.to(card, {
              scale: 1,
              duration: MOTION.enterDuration,
              ease: MOTION.enterEase,
              overwrite: 'auto',
            });

            activeIndex = nextIndex;
            setActiveItem(nextIndex);

            return;
          }

          // Switch projects: slide vertically
          const previousIndex = activeIndex;
          const previousSlide = slides[previousIndex];

          if (!previousSlide) return;

          const direction = nextIndex > previousIndex ? 1 : -1;

          switchTimeline?.kill();
          gsap.killTweensOf(slides);

          slides.forEach((slide, index) => {
            if (slide && index !== previousIndex && index !== nextIndex) {
              gsap.set(slide, {
                autoAlpha: 0,
                yPercent: 0,
                zIndex: 0,
              });
            }
          });

          gsap.set(previousSlide, {
            autoAlpha: 1,
            yPercent: 0,
            zIndex: 1,
          });

          gsap.set(nextSlide, {
            autoAlpha: 1,
            yPercent: direction * 100,
            zIndex: 2,
          });

          switchTimeline = gsap.timeline({
            defaults: {
              duration: MOTION.switchDuration,
              ease: MOTION.switchEase,
            },
            onComplete: () => {
              gsap.set(previousSlide, {
                autoAlpha: 0,
                yPercent: 0,
                zIndex: 0,
              });
            },
          });

          switchTimeline
            .to(previousSlide, { yPercent: -direction * 100 }, 0)
            .to(nextSlide, { yPercent: 0 }, 0);

          activeIndex = nextIndex;
          setActiveItem(nextIndex);
        };

        // -------------------------
        // Detect active row
        // -------------------------

        const getIndexUnderPointer = (hit: Element) => {
          const link = hit.closest<HTMLAnchorElement>('[data-work-index]');

          if (link && list.contains(link)) {
            const index = Number(link.dataset.workIndex);

            if (Number.isInteger(index) && index >= 0 && index < works.length) {
              return index;
            }
          }

          // Border / gap fallback:
          // Find the row nearest to the pointer vertically.
          let nearestIndex = -1;
          let nearestDistance = Infinity;

          items.forEach((item, index) => {
            const rect = item.getBoundingClientRect();

            const distance =
              pointerY < rect.top
                ? rect.top - pointerY
                : pointerY > rect.bottom
                  ? pointerY - rect.bottom
                  : 0;

            if (distance < nearestDistance) {
              nearestDistance = distance;
              nearestIndex = index;
            }
          });

          return nearestIndex;
        };

        // -------------------------
        const stop = watchPointer((point, hit) => {
          if (
            !point ||
            !hit ||
            !list.contains(hit) ||
            list.matches(':has(:focus-visible)')
          ) {
            deactivate();
            return;
          }
          const next = getIndexUnderPointer(hit);
          if (next < 0) {
            deactivate();
            return;
          }
          const first = activeIndex === -1;
          const moved = pointerX !== point.x || pointerY !== point.y;
          pointerX = point.x;
          pointerY = point.y;
          activate(next);
          if (first) {
            xTo(pointerX, pointerX);
            yTo(pointerY, pointerY);
          } else if (moved) {
            xTo(pointerX);
            yTo(pointerY);
          }
        });
        list.addEventListener('focusin', requestHitTest);
        list.addEventListener('focusout', requestHitTest);
        return () => {
          stop();
          list.removeEventListener('focusin', requestHitTest);
          list.removeEventListener('focusout', requestHitTest);
          switchTimeline?.kill();
          setActiveItem(-1);

          xTo.tween.pause();
          yTo.tween.pause();
          gsap.killTweensOf(preview);
          gsap.killTweensOf(card);
          gsap.killTweensOf(slides);
        };
      });

      return () => mm.revert();
    },
    {
      scope: sectionRef,
      dependencies: [works],
      revertOnUpdate: true,
    },
  );

  return { sectionRef, listRef, previewRef, cardRef, slideRefs };
}
