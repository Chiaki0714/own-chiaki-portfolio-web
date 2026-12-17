import Image from 'next/image';
import styles from './Concept.module.css';

const services = ['Design', 'Coding', 'Support'];

export default function Concept() {
  return (
    <section
      className={`sectionLarge ${styles.section}`}
      aria-labelledby='concept-heading'
    >
      <div className={`container ${styles.container}`}>
        <div className={styles.inner}>
          <div className={styles.content}>
            <h2 id='concept-heading' className='headingLg'>
              おしゃれで伝わる、
              <br />
              サクサク動く、
              <br />
              ながーく使える
            </h2>

            <p>
              丁寧な情報整理を土台に、見る人に伝わり、
              <br className={styles.desktopBreak} />
              使う人にやさしいWebサイトを制作しています。
            </p>
          </div>

          <ul className={styles.display} aria-label='提供サービス'>
            {services.map(service => (
              <li key={service} className={styles.item}>
                <Image
                  src='/icons/checkmark-square-03.svg'
                  alt=''
                  width={100}
                  height={100}
                  className={styles.icon}
                />
                <span>{service}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
