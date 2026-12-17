import type { ReactNode } from 'react';
import CTA from '@/components/CTA/CTA';
import Footer from '@/components/Footer/Footer';
import RevealLayout from '@/components/RevealLayout/RevealLayout';

export default function StandardLayout({ children }: { children: ReactNode }) {
  return (
    <RevealLayout
      bottom={
        <>
          <CTA />
          <Footer />
        </>
      }
    >
      {children}
    </RevealLayout>
  );
}
