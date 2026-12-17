const allowed = '(prefers-reduced-motion: no-preference)';
const finePointer = '(hover: hover) and (pointer: fine)';
export const MEDIA = {
  allowed,
  finePointer,
  reducedMotion: '(prefers-reduced-motion: reduce)',
  desktop: `(min-width: 48rem) and ${finePointer} and ${allowed}`,
  preview: `(min-width: 64rem) and ${finePointer} and ${allowed}`,
} as const;
