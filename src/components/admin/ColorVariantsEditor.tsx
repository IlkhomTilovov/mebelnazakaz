import { useState } from 'react';
import { Plus, Trash2, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LazyImage } from '@/components/LazyImage';
import { supabase } from '@/integrations/supabase/client';
import { convertImageToWebP } from '@/lib/imageToWebp';
import { useToast } from '@/hooks/use-toast';
import type { ProductColorVariant } from '@/lib/productColors';

interface Props {
  value: ProductColorVariant[];
  onChange: (value: ProductColorVariant[]) => void;
  onUploadingChange: (uploading: boolean) => void;
  images: string[];
}

export function ColorVariantsEditor({ value, onChange, onUploadingChange, images }: Props) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const { toast } = useToast();
  const update = (id: string, patch: Partial<ProductColorVariant>) => {
    onChange(value.map(item => item.id === id ? { ...item, ...patch } : item));
  };
  const upload = async (id: string, file?: File) => {
    if (!file) return;
    setUploadingId(id);
    onUploadingChange(true);
    try {
      const webp = await convertImageToWebP(file);
      const extension = webp.type === 'image/webp' ? 'webp' : webp.type === 'image/png' ? 'png' : webp.type === 'image/gif' ? 'gif' : webp.type === 'image/svg+xml' ? 'svg' : 'jpg';
      const path = `colors/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage.from('product-images').upload(path, webp, {
        contentType: webp.type, cacheControl: '31536000',
      });
      if (error) throw error;
      const { data } = supabase.storage.from('product-images').getPublicUrl(path);
      update(id, { image: data.publicUrl });
    } catch {
      toast({ variant: 'destructive', title: 'Rasm yuklanmadi', description: 'Qayta urinib ko‘ring.' });
    } finally {
      setUploadingId(null);
      onUploadingChange(false);
    }
  };
  return (
    <section className="space-y-4 border-t pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-medium">Ranglar va rasmlar</h3>
        <Button variant="outline" size="sm" disabled={uploadingId !== null} onClick={() => onChange([...value, {
          id: crypto.randomUUID(), name_uz: '', name_ru: '', image: '',
        }])}><Plus className="mr-2 h-4 w-4" />Rang qo‘shish</Button>
      </div>
      {value.map((variant, index) => (
        <div key={variant.id} className="space-y-3 border-b pb-4">
          <div className="flex items-start gap-3">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
              {variant.image && <LazyImage src={variant.image} alt={variant.name_uz} className="h-full w-full object-cover" wrapperClassName="h-full w-full" />}
            </div>
            <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
              <Input aria-label={`Rang ${index + 1} (UZ)`} placeholder="Rang nomi (UZ)" value={variant.name_uz} disabled={uploadingId !== null} onChange={e => update(variant.id, { name_uz: e.target.value })} />
              <Input aria-label={`Rang ${index + 1} (RU)`} placeholder="Rang nomi (RU)" value={variant.name_ru} disabled={uploadingId !== null} onChange={e => update(variant.id, { name_ru: e.target.value })} />
            </div>
            <Button variant="ghost" size="icon" title="Rangni o‘chirish" aria-label={`Rang ${index + 1} ni o‘chirish`} disabled={uploadingId !== null} onClick={() => onChange(value.filter(v => v.id !== variant.id))}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input id={`color-file-${variant.id}`} type="file" accept="image/*" className="sr-only" disabled={uploadingId !== null} onChange={e => { void upload(variant.id, e.target.files?.[0]); e.target.value = ''; }} />
            <Button asChild variant="outline" size="sm" className={uploadingId !== null ? 'pointer-events-none opacity-50' : ''}>
              <label htmlFor={`color-file-${variant.id}`} className="cursor-pointer">
                {uploadingId === variant.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}Rasm yuklash
              </label>
            </Button>
            {images.map((image, i) => (
              <Button key={image} variant="outline" size="icon" disabled={uploadingId !== null} aria-label={`Rang ${index + 1} uchun rasm ${i + 1}`} aria-pressed={image === variant.image} title={`Rasm ${i + 1}`} className={`h-10 w-10 overflow-hidden p-0 ${image === variant.image ? 'border-primary ring-1 ring-primary' : ''}`} onClick={() => update(variant.id, { image })}>
                <LazyImage src={image} alt="" className="h-full w-full object-cover" wrapperClassName="h-full w-full" />
              </Button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}