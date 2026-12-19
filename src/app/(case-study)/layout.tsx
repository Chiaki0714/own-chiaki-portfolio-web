import type { ReactNode } from 'react';
import NextCase from '@/app/(case-study)/works/[slug]/_components/NextCase/NextCase';
import Footer from '@/components/Footer/Footer';
import RevealLayout from '@/components/RevealLayout/RevealLayout';

export default function CaseStudyLayout({ children }: { children: ReactNode }) {
  return (
    <RevealLayout
      bottom={
        <>
          <NextCase />
          <Footer />
        </>
      }
    >
      {children}
    </RevealLayout>
  );
}
