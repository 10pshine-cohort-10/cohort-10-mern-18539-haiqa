import heroBanner from '../assets/hero-banner.jpg';

export default function WelcomeBanner({ userName = '', title = 'Dashboard', subtitle = 'Your thoughts, thoughtfully organized.', children }) {
  const firstName = userName.trim().split(/\s+/)[0];

  return (
    <section
      aria-labelledby="welcome-title"
      className="relative animate-fade-in overflow-hidden rounded-2xl border border-line bg-[#f1f0ea] shadow-card"
    >
      <img
        src={heroBanner}
        alt=""
        aria-hidden="true"
        className="absolute inset-y-0 right-0 hidden h-full w-auto max-w-none object-cover opacity-90 sm:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-linear-to-r from-[#f1f0ea] from-30% via-[#f1f0ea]/50 via-45% to-transparent to-60% sm:block"
      />
      <div
        aria-hidden="true"
        className="absolute -right-16 -bottom-24 hidden size-64 rounded-full bg-sage-300/50 md:block"
      />
      <div className="relative max-w-md px-6 py-8 sm:px-10 sm:py-10">
        {firstName && (
          <p className="text-sm font-semibold tracking-wide text-sage-600 uppercase">
            Welcome back, {firstName}
          </p>
        )}
        <h1 id="welcome-title" className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted sm:text-lg">
          {subtitle}
        </p>
        {children && <div className="mt-5">{children}</div>}
      </div>
    </section>
  );
}
