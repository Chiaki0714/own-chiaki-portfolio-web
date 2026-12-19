import type { Metadata } from 'next';
import { Inter, Noto_Sans_JP, Shippori_Mincho } from 'next/font/google';
import LenisProvider from '@/providers/LenisProvider';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter-loaded',
});

const notoSansJp = Noto_Sans_JP({
  preload: false,
  display: 'swap',
  variable: '--font-noto-sans-jp-loaded',
});

const shipporiMincho = Shippori_Mincho({
  weight: ['400'],
  preload: false,
  display: 'swap',
  variable: '--font-shippori-mincho-loaded',
});

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'Portfolio website',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang='ja'
      className={`${inter.variable} ${notoSansJp.variable} ${shipporiMincho.variable}`}
    >
      <body>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
