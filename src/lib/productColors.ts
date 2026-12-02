export interface ProductColorVariant {
  id: string;
  name_uz: string;
  name_ru: string;
  image: string;
}

export function parseColorVariants(value: unknown): ProductColorVariant[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is ProductColorVariant =>
    typeof item === 'object' && item !== null &&
    typeof item.id === 'string' && typeof item.name_uz === 'string' &&
    typeof item.name_ru === 'string' && typeof item.image === 'string' &&
    item.name_uz.trim().length > 0 && item.image.length > 0
  );
}

export function colorLabel(variant: ProductColorVariant, language: string): string {
  return language === 'ru' ? variant.name_ru || variant.name_uz : variant.name_uz;
}

export function colorGallery(images: string[], variants: ProductColorVariant[]): string[] {
  return [...new Set([...images, ...variants.map(variant => variant.image)])];
}