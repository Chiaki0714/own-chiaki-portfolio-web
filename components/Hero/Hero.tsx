import Image from 'next/image';
import HeroMarquee from './HeroMarquee';
import styles from './Hero.module.css';

const name = ['松', '永', '千', '晶'];

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby='hero-heading'>
      {/* 背景写真 */}
      <div className={styles.background} aria-hidden='true'>
        <Image
          src='/images/hero/mv-bg.png'
          alt=''
          fill
          sizes='100vw'
          preload
          quality={90}
          className={styles.image}
        />
      </div>

      {/* 背景と人物の間に配置する英字 */}
      <HeroMarquee />

      {/* 人物の切り抜き画像 */}
      <div className={styles.foreground} aria-hidden='true'>
        <Image
          src='/images/hero/mv-bg-cutout.png'
          alt=''
          fill
          sizes='100vw'
          quality={90}
          className={styles.image}
        />
      </div>

      {/* コンテンツ */}
      <div className={`container ${styles.content}`}>
        <h1
          id='hero-heading'
          className={`headingXl ${styles.name}`}
          aria-label='松永千晶'
        >
          {name.map(char => (
            <span key={char} aria-hidden='true'>
              {char}
            </span>
          ))}
        </h1>

        <p className={styles.role}>
          <span>Freelance</span>
          <span>Designer &amp; Developer</span>
        </p>
      </div>
    </section>
  );
}
