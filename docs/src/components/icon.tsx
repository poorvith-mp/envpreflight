import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';

// One place for Hugeicons defaults: a slightly heavier stroke reads better at the large sizes the site uses.
export function Icon({ icon, size = 24, className, strokeWidth = 1.6 }: { icon: IconSvgElement; size?: number; className?: string; strokeWidth?: number }) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}

/** The large rounded icon tile used to name a thing (feature, surface, rule). */
export function IconTile({ icon, size = 'lg', className = '' }: { icon: IconSvgElement; size?: 'md' | 'lg' | 'xl'; className?: string }) {
  // Phones get a step smaller tile; from 640px up the full "huge icon" size.
  const box = {
    md: 'size-11 rounded-xl sm:size-12 [&_svg]:size-[22px] sm:[&_svg]:size-6',
    lg: 'size-14 rounded-2xl sm:size-[72px] [&_svg]:size-7 sm:[&_svg]:size-9',
    xl: 'size-20 rounded-3xl sm:size-24 [&_svg]:size-10 sm:[&_svg]:size-12',
  }[size];
  const px = { md: 24, lg: 36, xl: 48 }[size];
  return (
    <span className={`inline-flex shrink-0 items-center justify-center bg-accent-soft text-accent-brand ${box} ${className}`}>
      <Icon icon={icon} size={px} />
    </span>
  );
}
