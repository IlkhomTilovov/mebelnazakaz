export interface ProductColorVariant {
  id: string;
  name_uz: string;
  name_ru: string;
  image: string;
  hex?: string;
}

export function isColorHex(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

export function colorHex(variant: ProductColorVariant): string | undefined {
  if (isColorHex(variant.hex)) return variant.hex;
  const names: Record<string, string> = { qora: '#000000', oq: '#ffffff', kulrang: '#808080', jigarrang: '#8b4513', 'ko‘k': '#0000ff', yashil: '#008000', qizil: '#ff0000' };
  return names[variant.name_uz.trim().toLowerCase()];
}

export function parseColorVariants(value: unknown): ProductColorVariant[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is ProductColorVariant =>
    typeof item === 'object' && item !== null &&
    typeof item.id === 'string' && typeof item.name_uz === 'string' &&
    typeof item.name_ru === 'string' && typeof item.image === 'string' &&
    item.name_uz.trim().length > 0 && (item.image.length > 0 || isColorHex((item as ProductColorVariant).hex))
  );
}

export function colorLabel(variant: ProductColorVariant, language: string): string {
  return language === 'ru' ? variant.name_ru || variant.name_uz : variant.name_uz;
}

export function colorGallery(images: string[], variants: ProductColorVariant[]): string[] {
  return [...new Set([...images, ...variants.map(variant => variant.image)].filter(Boolean))];
}