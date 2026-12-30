/* eslint-disable @next/next/no-img-element */

/** SK Temai crest. */
export function BrandMark({ size = 40 }: { size?: number }) {
  return <img src="/logo-sktemai.png" alt="Logo SK Temai" className="brand-logo" style={{ height: size, width: 'auto' }} />;
}

export default function Logo({ school = 'SK Temai' }: { school?: string }) {
  return (
    <a href="/" className="brand" aria-label="HadirTemai">
      <BrandMark />
      <span className="brand-text"><b>HadirTemai</b><span>{school}</span></span>
    </a>
  );
}
