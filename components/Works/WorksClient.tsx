'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Work } from '@/data/works';
import Button from '@/components/Button/Button';
import styles from './Works.module.css';

gsap.registerPlugin(useGSAP);

type WorksClientProps = {
  works: Work[];
};

const MOTION = {
  followDuration: 0.45,
  enterDuration: 0.8,
  leaveDuration: 0.45,
  switchDuration: 0.7,
  switchEase: 'power3.inOut',
  enterEase: 'power3.out',
  leaveEase: 'power3.in',
} as const;

export default function WorksClient({ works }: WorksClientProps) {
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

      mm.add(
        '(min-width: 48rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const items = Array.from(
            list.querySelectorAll<HTMLAnchorElement>('[data-work-index]'),
          );

          let activeIndex = -1;
          let switchTimeline: gsap.core.Timeline | null = null;

          let hasPointer = false;
          let pointerX = 0;
          let pointerY = 0;

          const smoothPointer = {
            x: 0,
            y: 0,
          };

          // -------------------------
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
          // Smooth cursor following
          // -------------------------

          const followPointer = (x: number, y: number) => {
            gsap.to(smoothPointer, {
              x,
              y,
              duration: MOTION.followDuration,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          };

          // -------------------------
          // Deactivate preview
          // -------------------------

          const deactivate = () => {
            if (activeIndex === -1) return;

            activeIndex = -1;
            setActiveItem(-1);

            switchTimeline?.kill();
            gsap.killTweensOf(smoothPointer);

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

              gsap.killTweensOf(smoothPointer);

              smoothPointer.x = pointerX;
              smoothPointer.y = pointerY;

              gsap.killTweensOf(card);
              gsap.killTweensOf(preview, 'autoAlpha');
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

          const getIndexUnderPointer = () => {
            if (!hasPointer) return -1;

            const listRect = list.getBoundingClientRect();

            // First, check the entire Works list.
            const insideList =
              pointerX >= listRect.left &&
              pointerX < listRect.right &&
              pointerY >= listRect.top &&
              pointerY < listRect.bottom;

            if (!insideList) return -1;

            // Do not activate through unrelated overlays.
            const hit = document.elementFromPoint(pointerX, pointerY);

            if (!hit || !list.contains(hit)) {
              return -1;
            }

            // Exact link detection when available.
            const link = hit.closest<HTMLAnchorElement>('[data-work-index]');

            if (link && list.contains(link)) {
              const index = Number(link.dataset.workIndex);

              if (
                Number.isInteger(index) &&
                index >= 0 &&
                index < works.length
              ) {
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
          // Frame update
          // -------------------------

          const update = () => {
            if (!hasPointer) return;

            const nextIndex = getIndexUnderPointer();

            if (nextIndex === -1) {
              deactivate();
              return;
            }

            activate(nextIndex);

            // Update the preview position each frame.
            // Scrolling is immediate; pointer movement is eased.
            gsap.set(preview, {
              x: smoothPointer.x,
              y: smoothPointer.y,
            });
          };

          // -------------------------
          // Pointer events
          // -------------------------

          const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return;

            hasPointer = true;
            pointerX = event.clientX;
            pointerY = event.clientY;

            if (activeIndex === -1) {
              smoothPointer.x = pointerX;
              smoothPointer.y = pointerY;
            } else {
              followPointer(pointerX, pointerY);
            }
          };

          const onPointerLeaveWindow = () => {
            hasPointer = false;
            deactivate();
          };

          // -------------------------
          // Event listeners
          // -------------------------

          gsap.ticker.add(update);

          window.addEventListener('pointermove', onPointerMove, {
            passive: true,
          });

          document.addEventListener('pointerleave', onPointerLeaveWindow);

          window.addEventListener('blur', onPointerLeaveWindow);

          // -------------------------
          // Cleanup
          // -------------------------

          return () => {
            gsap.ticker.remove(update);

            window.removeEventListener('pointermove', onPointerMove);

            document.removeEventListener('pointerleave', onPointerLeaveWindow);

            window.removeEventListener('blur', onPointerLeaveWindow);

            switchTimeline?.kill();
            setActiveItem(-1);

            gsap.killTweensOf(smoothPointer);
            gsap.killTweensOf(preview);
            gsap.killTweensOf(card);
            gsap.killTweensOf(slides);
          };
        },
      );

      return () => mm.revert();
    },
    {
      scope: sectionRef,
      dependencies: [works],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      id='works'
      ref={sectionRef}
      className={styles.section}
      aria-labelledby='works-heading'
    >
      <div className={`containerWide ${styles.container}`}>
        <div className={styles.inner}>
          {/* Heading */}
          <div className={styles.heading}>
            <h2 id='works-heading' className={styles.sectionTitle}>
              Recent Works
            </h2>
          </div>

          {/* Works list */}
          <ul ref={listRef} className={styles.list}>
            {works.map((work, index) => (
              <li key={work.id} className={styles.item}>
                <Link
                  href={`/works/${work.slug}`}
                  className={styles.itemLink}
                  data-work-index={index}
                >
                  {/* Mobile thumbnail */}
                  <div
                    className={styles.thumbnail}
                    style={{
                      backgroundColor: work.background,
                    }}
                  >
                    <div className={styles.thumbnailImage}>
                      <Image
                        src={work.image}
                        alt={`${work.title}のWebサイト`}
                        fill
                        sizes='(max-width: 767px) calc(100vw - 128px), 304px'
                        className={styles.image}
                      />
                    </div>
                  </div>

                  {/* Work information */}
                  <div className={styles.itemInner}>
                    <h3 className={styles.name}>{work.title}</h3>
                    <p className={styles.category}>{work.category}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/* View more */}
          <div className={styles.buttonWrapper}>
            <Button href='/works' color='default'>
              View more
            </Button>
          </div>
        </div>
      </div>

      {/* Shared desktop hover preview */}
      <div ref={previewRef} className={styles.preview} aria-hidden='true'>
        <div ref={cardRef} className={styles.previewCard}>
          <div className={styles.previewViewport}>
            {works.map((work, index) => (
              <div
                key={work.id}
                ref={element => {
                  slideRefs.current[index] = element;
                }}
                className={styles.previewSlide}
                style={{
                  backgroundColor: work.background,
                }}
              >
                <div className={styles.previewImage}>
                  <Image
                    src={work.previewImage ?? work.image}
                    alt=''
                    fill
                    sizes='304px'
                    unoptimized
                    className={styles.previewAsset}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
