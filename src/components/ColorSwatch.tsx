import { colorHex, type ProductColorVariant } from '@/lib/productColors';

export function ColorSwatch({ variant, className = 'h-full w-full' }: { variant: ProductColorVariant; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`${className} shrink-0 rounded-full border border-border/35 text-muted-foreground`}>
      <circle cx="16" cy="16" r="16" fill={colorHex(variant) || 'currentColor'} />
    </svg>
  );
}