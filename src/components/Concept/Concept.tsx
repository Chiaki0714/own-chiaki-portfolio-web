import Image from 'next/image';
import styles from './Concept.module.css';

const services = [
  {
    name: 'Design',
    src: '/images/concept/design.svg',
    width: 417,
  },
  {
    name: 'Coding',
    src: '/images/concept/coding.svg',
    width: 433,
  },
  {
    name: 'Support',
    src: '/images/concept/support.svg',
    width: 487,
  },
];

export default function Concept() {
  return (
    <section
      className={`sectionLarge ${styles.section}`}
      aria-labelledby='concept-heading'
    >
      <div className={`container ${styles.container}`}>
        <div className={styles.inner}>
          <div className={styles.intro}>
            <h2 id='concept-heading' className={`headingLg ${styles.catch}`}>
              おしゃれで伝わる、
              <br />
              サクサク動く、
              <br />
              ながーく使える
            </h2>

            <ul className={styles.display} aria-label='提供サービス'>
              {services.map(service => (
                <li key={service.name} className={styles.item}>
                  <Image
                    src='/icons/checkmark-square-03.svg'
                    alt=''
                    width={100}
                    height={100}
                    className={styles.icon}
                    unoptimized
                  />

                  <Image
                    src={service.src}
                    alt={service.name}
                    width={service.width}
                    height={136}
                    className={styles.displayText}
                    unoptimized
                  />
                </li>
              ))}
            </ul>
          </div>

          <p className={styles.body}>
            丁寧な情報整理を土台に、見る人に伝わり、
            <br className={styles.desktopBreak} />
            使う人にやさしいWebサイトを制作しています。
          </p>
        </div>
      </div>
    </section>
  );
}
