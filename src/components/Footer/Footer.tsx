import Link from 'next/link';
import styles from './Footer.module.css';

const navigation = [
  { label: 'Home', href: '/' },
  { label: 'Works', href: '/#works' },
  // Restore Services when the home page includes #services.
  { label: 'Contact', href: '/contact' },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <nav className={styles.nav} aria-label='フッターナビゲーション'>
          <ul className={styles.list}>
            {navigation.map(item => (
              <li key={item.label} className={styles.item}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <small className={styles.copyright}>
          © Chiaki Matsunaga All Rights Reserved.
        </small>
      </div>
    </footer>
  );
}
