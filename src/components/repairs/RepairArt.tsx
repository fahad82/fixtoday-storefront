// Colourful drawings for devices and repairs. Used until the shop uploads its own photos.
import React from 'react';

type ArtProps = { className?: string };

const Frame = ({ bg, children, className }: { bg: string; children: React.ReactNode; className?: string }) => (
  <svg viewBox="0 0 120 120" className={className} role="img" aria-hidden="true">
    <circle cx="60" cy="60" r="56" fill={bg} />
    {children}
  </svg>
);

// A phone seen from the front, used by several repairs.
const PhoneFront = ({ screen = '#dbeafe', notch = '#0f172a' }: { screen?: string; notch?: string }) => (
  <g>
    <rect x="38" y="18" width="44" height="84" rx="9" fill="#0f172a" />
    <rect x="41" y="21" width="38" height="78" rx="7" fill={screen} />
    <rect x="53" y="24" width="14" height="4" rx="2" fill={notch} />
  </g>
);

const PhoneBack = ({ body = '#1e293b' }: { body?: string }) => (
  <g>
    <rect x="38" y="18" width="44" height="84" rx="9" fill={body} />
    <rect x="43" y="23" width="20" height="20" rx="6" fill="#334155" />
  </g>
);

export function DeviceArt({ type, className }: ArtProps & { type: string }) {
  switch (type) {
    case 'tablet':
      return (
        <Frame bg="#ede9fe" className={className}>
          <rect x="24" y="22" width="72" height="76" rx="8" fill="#1e1b4b" />
          <rect x="28" y="26" width="64" height="68" rx="5" fill="#c4b5fd" />
          <circle cx="60" cy="60" r="14" fill="#8b5cf6" opacity=".55" />
          <circle cx="72" cy="46" r="7" fill="#f0abfc" opacity=".8" />
        </Frame>
      );
    case 'laptop':
      return (
        <Frame bg="#dcfce7" className={className}>
          <rect x="26" y="30" width="68" height="44" rx="5" fill="#14532d" />
          <rect x="30" y="34" width="60" height="36" rx="3" fill="#86efac" />
          <path d="M18 78h84l-6 10H24z" fill="#166534" />
          <rect x="52" y="78" width="16" height="3" rx="1.5" fill="#bbf7d0" />
        </Frame>
      );
    case 'console':
      return (
        <Frame bg="#fee2e2" className={className}>
          <path d="M28 52c0-8 6-12 14-12h36c8 0 14 4 14 12l4 22c1 8-6 12-12 8l-8-6H44l-8 6c-6 4-13 0-12-8z" fill="#7f1d1d" />
          <circle cx="44" cy="58" r="6" fill="#fca5a5" />
          <circle cx="78" cy="54" r="3" fill="#fde68a" />
          <circle cx="84" cy="60" r="3" fill="#93c5fd" />
          <circle cx="72" cy="60" r="3" fill="#86efac" />
        </Frame>
      );
    case 'watch':
      return (
        <Frame bg="#ffedd5" className={className}>
          <rect x="48" y="16" width="24" height="88" rx="8" fill="#9a3412" />
          <rect x="38" y="36" width="44" height="48" rx="12" fill="#0f172a" />
          <rect x="42" y="40" width="36" height="40" rx="9" fill="#fdba74" />
        </Frame>
      );
    default:
      return (
        <Frame bg="#dbeafe" className={className}>
          <PhoneFront screen="#93c5fd" />
          <circle cx="60" cy="62" r="13" fill="#3b82f6" opacity=".5" />
          <circle cx="68" cy="50" r="6" fill="#fbbf24" opacity=".85" />
        </Frame>
      );
  }
}

export function RepairArt({ type, className }: ArtProps & { type: string }) {
  switch (type) {
    case 'screen':
      return (
        <Frame bg="#dbeafe" className={className}>
          <PhoneFront screen="#bfdbfe" />
          <path d="M48 36l10 14-6 8 12 10-4 14M58 50l10-6M52 58l-8 6M64 68l12 2" stroke="#1d4ed8" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </Frame>
      );
    case 'battery':
      return (
        <Frame bg="#dcfce7" className={className}>
          <rect x="34" y="34" width="48" height="52" rx="8" fill="#166534" />
          <rect x="52" y="28" width="12" height="8" rx="2" fill="#166534" />
          <rect x="40" y="56" width="36" height="24" rx="4" fill="#4ade80" />
          <path d="M60 40l-8 14h8l-4 12 12-16h-8l4-10z" fill="#fef08a" />
        </Frame>
      );
    case 'back_camera':
      return (
        <Frame bg="#f3e8ff" className={className}>
          <PhoneBack body="#4c1d95" />
          <circle cx="49" cy="29" r="5" fill="#0f172a" stroke="#c4b5fd" strokeWidth="1.5" />
          <circle cx="57" cy="37" r="5" fill="#0f172a" stroke="#c4b5fd" strokeWidth="1.5" />
          <circle cx="49" cy="37" r="2" fill="#fde68a" />
          <circle cx="78" cy="78" r="18" fill="#a855f7" opacity=".25" />
          <circle cx="78" cy="78" r="11" fill="#0f172a" stroke="#e9d5ff" strokeWidth="3" />
          <circle cx="75" cy="75" r="3" fill="#e9d5ff" />
        </Frame>
      );
    case 'front_camera':
      return (
        <Frame bg="#fce7f3" className={className}>
          <PhoneFront screen="#fbcfe8" />
          <circle cx="60" cy="26" r="2.5" fill="#f472b6" />
          <circle cx="60" cy="62" r="11" fill="#ec4899" opacity=".35" />
          <circle cx="60" cy="58" r="6" fill="#be185d" />
          <path d="M48 76c3-8 21-8 24 0" fill="#be185d" />
        </Frame>
      );
    case 'charging_port':
      return (
        <Frame bg="#fef3c7" className={className}>
          <rect x="38" y="14" width="44" height="62" rx="9" fill="#0f172a" />
          <rect x="41" y="17" width="38" height="56" rx="7" fill="#fde68a" />
          <rect x="54" y="70" width="12" height="4" rx="2" fill="#78350f" />
          <rect x="54" y="80" width="12" height="10" rx="2" fill="#b45309" />
          <path d="M60 90v14" stroke="#b45309" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 30l-7 13h7l-3 11 10-15h-7l3-9z" fill="#f59e0b" />
        </Frame>
      );
    case 'back_glass':
      return (
        <Frame bg="#cffafe" className={className}>
          <PhoneBack body="#155e75" />
          <path d="M66 50l-6 12 8 8-4 14M60 62l-10 4M68 70l10-2" stroke="#a5f3fc" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </Frame>
      );
    case 'speaker':
      return (
        <Frame bg="#ffedd5" className={className}>
          <PhoneFront screen="#fed7aa" />
          <path d="M50 54h6l8-7v26l-8-7h-6z" fill="#c2410c" />
          <path d="M69 52c4 4 4 12 0 16M73 48c7 7 7 17 0 24" stroke="#ea580c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </Frame>
      );
    case 'water_damage':
      return (
        <Frame bg="#e0f2fe" className={className}>
          <PhoneFront screen="#bae6fd" />
          <path d="M60 40c-9 12-13 18-13 25a13 13 0 0 0 26 0c0-7-4-13-13-25z" fill="#0284c7" />
          <path d="M54 66a6 6 0 0 0 6 6" stroke="#e0f2fe" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </Frame>
      );
    case 'keyboard':
      return (
        <Frame bg="#e0e7ff" className={className}>
          <rect x="20" y="42" width="80" height="40" rx="6" fill="#312e81" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3, 4, 5].map((c) => (
              <rect key={`${r}-${c}`} x={26 + c * 12} y={48 + r * 10} width="9" height="7" rx="1.5" fill={r === 1 && c === 2 ? '#fbbf24' : '#a5b4fc'} />
            ))
          )}
        </Frame>
      );
    case 'hdmi_port':
      return (
        <Frame bg="#ccfbf1" className={className}>
          <rect x="26" y="38" width="68" height="30" rx="6" fill="#134e4a" />
          <path d="M46 50h28l-4 8H50z" fill="#5eead4" />
          <path d="M60 68v28" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />
        </Frame>
      );
    case 'overheating':
      return (
        <Frame bg="#fee2e2" className={className}>
          <rect x="54" y="22" width="12" height="54" rx="6" fill="#fecaca" stroke="#991b1b" strokeWidth="3" />
          <circle cx="60" cy="84" r="13" fill="#dc2626" />
          <rect x="57" y="40" width="6" height="40" rx="3" fill="#dc2626" />
          <path d="M80 34c4 4 4 8 0 12M88 30c6 6 6 14 0 20" stroke="#f97316" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </Frame>
      );
    case 'controller':
      return (
        <Frame bg="#ede9fe" className={className}>
          <path d="M24 54c0-8 6-12 14-12h44c8 0 14 4 14 12l4 20c1 8-6 12-12 8l-8-6H40l-8 6c-6 4-13 0-12-8z" fill="#5b21b6" />
          <rect x="36" y="56" width="14" height="4" rx="2" fill="#ddd6fe" />
          <rect x="41" y="51" width="4" height="14" rx="2" fill="#ddd6fe" />
          <circle cx="78" cy="54" r="3.5" fill="#fde68a" />
          <circle cx="86" cy="60" r="3.5" fill="#86efac" />
          <circle cx="70" cy="60" r="3.5" fill="#93c5fd" />
        </Frame>
      );
    default:
      return (
        <Frame bg="#d1fae5" className={className}>
          <PhoneFront screen="#a7f3d0" />
          <circle cx="58" cy="58" r="12" fill="none" stroke="#047857" strokeWidth="4" />
          <path d="M67 67l12 12" stroke="#047857" strokeWidth="5" strokeLinecap="round" />
        </Frame>
      );
  }
}

/** The shop's photo when there is one, otherwise the drawing. */
export function PictureOr({ src, alt, fallback, className }: { src?: string | null; alt: string; fallback: React.ReactNode; className?: string }) {
  if (!src) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`${className || ''} object-contain`} loading="lazy" />;
}
