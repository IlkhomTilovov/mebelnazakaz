import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { colorHex, type ProductColorVariant } from '@/lib/productColors';

interface Props {
  value: ProductColorVariant[];
  onChange: (value: ProductColorVariant[]) => void;
}

export function ColorVariantsEditor({ value, onChange }: Props) {
  const update = (id: string, patch: Partial<ProductColorVariant>) => {
    onChange(value.map(item => item.id === id ? { ...item, ...patch } : item));
  };
  return (
    <section className="space-y-4 border-t pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-medium">Ranglar</h3>
        <Button variant="outline" size="sm" onClick={() => onChange([...value, {
          id: crypto.randomUUID(), name_uz: '', name_ru: '', image: '', hex: '#000000',
        }])}><Plus className="mr-2 h-4 w-4" />Rang qo‘shish</Button>
      </div>
      {value.map((variant, index) => (
        <div key={variant.id} className="flex items-start gap-3 border-b pb-4">
          <Input type="color" aria-label={`Rang ${index + 1} ni tanlash`} title="Rangni tanlash" value={colorHex(variant) || '#000000'} onChange={e => update(variant.id, { hex: e.target.value })} className="h-12 w-12 shrink-0 cursor-pointer rounded-md p-1" />
          <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
            <Input aria-label={`Rang ${index + 1} (UZ)`} placeholder="Rang nomi (UZ)" value={variant.name_uz} onChange={e => update(variant.id, { name_uz: e.target.value })} />
            <Input aria-label={`Rang ${index + 1} (RU)`} placeholder="Rang nomi (RU)" value={variant.name_ru} onChange={e => update(variant.id, { name_ru: e.target.value })} />
          </div>
          <Button variant="ghost" size="icon" title="Rangni o‘chirish" aria-label={`Rang ${index + 1} ni o‘chirish`} onClick={() => onChange(value.filter(v => v.id !== variant.id))}><Trash2 className="h-4 w-4 text-destructive" /></Button>
        </div>
      ))}
    </section>
  );
}
