import { MapPinCheck } from 'lucide-react';

export function BrandMark({ size = 20 }: { size?: number }) {
  return <span className="brand-mark" aria-hidden><MapPinCheck size={size} strokeWidth={2.4} /></span>;
}

export default function Logo({ school = 'SK Temai' }: { school?: string }) {
  return (
    <a href="/" className="brand" aria-label="HadirTemai">
      <BrandMark />
      <span className="brand-text"><b>HadirTemai</b><span>{school}</span></span>
    </a>
  );
}
