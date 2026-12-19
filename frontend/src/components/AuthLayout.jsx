import heroBanner from '../assets/hero-banner.jpg';

const BRAND_FONT_URL = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,600&display=swap';
const brandFont = { fontFamily: "'Playfair Display', Georgia, serif" };

function LeafIcon({ className }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path
        d="M32 4C18 16 12 28 12 38c0 11 9 20 20 20s20-9 20-20C52 28 46 16 32 4z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M32 14v48M32 28l-9-7M32 28l9-7M32 39l-12-9M32 39l12-9M32 50l-8-6M32 50l8-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Hills() {
  return (
    <svg
      viewBox="0 0 400 140"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-40 w-full"
    >
      <path d="M0 70 C70 30 130 40 200 70 S330 100 400 55 V140 H0z" fill="#ffffff" fillOpacity="0.08" />
      <path d="M0 95 C80 60 150 75 230 95 S350 115 400 85 V140 H0z" fill="#ffffff" fillOpacity="0.1" />
      <path d="M0 118 C90 95 170 105 250 118 S360 130 400 112 V140 H0z" fill="#ffffff" fillOpacity="0.12" />
    </svg>
  );
}

function Brand({ size = 'large' }) {
  const isLarge = size === 'large';
  return (
    <div className="flex flex-col items-center text-center">
      <LeafIcon className={isLarge ? 'size-40 drop-shadow-lg' : 'size-20'} />
      <p style={brandFont} className={`font-bold tracking-tight ${isLarge ? 'mt-5 text-6xl' : 'mt-3 text-4xl'}`}>
        Leafnote
      </p>
      <p
        style={brandFont}
        className={`italic ${isLarge ? 'mt-4 max-w-xs text-xl text-white/85' : 'mt-1 text-base opacity-80'}`}
      >
        Your thoughts, thoughtfully organized.
      </p>
    </div>
  );
}

export default function AuthLayout({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-sage-50 px-4 py-10 text-ink">
      <link rel="stylesheet" href={BRAND_FONT_URL} precedence="default" />
      <img
        src={heroBanner}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full scale-105 object-cover opacity-25 blur-sm"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-sage-50/80 via-white/60 to-sage-100/80" />

      <div className="relative grid w-full max-w-5xl animate-fade-in overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl lg:grid-cols-2">
        <section className="relative hidden flex-col items-center justify-center overflow-hidden bg-sage-700 px-10 pt-16 pb-48 text-white lg:flex">
          <img
            src={heroBanner}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover opacity-20 mix-blend-luminosity"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-sage-700/70 via-sage-700/80 to-sage-800/90" />
          <div className="relative">
            <Brand />
          </div>
          <Hills />
        </section>

        <section className="bg-linear-to-br from-white via-white to-sage-50 px-6 py-10 sm:px-12 sm:py-14">
          <div className="mb-8 text-sage-700 lg:hidden">
            <Brand size="small" />
          </div>
          <p className="text-xs font-semibold tracking-wider text-sage-600 uppercase">{eyebrow}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-ink-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6">{footer}</div>}
        </section>
      </div>
    </div>
  );
}
