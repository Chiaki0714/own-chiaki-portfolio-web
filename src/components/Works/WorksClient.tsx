'use client';

import { useWorksPreview } from './useWorksPreview';
import Image from 'next/image';
import Link from 'next/link';

import type { Work } from '@/data/works';
import Button from '@/components/Button/Button';
import styles from './Works.module.css';

type WorksClientProps = {
  works: Work[];
};

export default function WorksClient({ works }: WorksClientProps) {
  const { sectionRef, listRef, previewRef, cardRef, slideRefs } =
    useWorksPreview(works);
  return (
    <section
      id='works'
      ref={sectionRef}
      className={`sectionEndLarge ${styles.section}`}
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
                        alt=''
                        fill
                        sizes='(width < 48rem) calc(100vw - 8rem), (width < 64rem) calc(50vw - 8rem), 496px'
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

          <Button className={styles.moreButton} href='/works' color='default'>
            View more
          </Button>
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
