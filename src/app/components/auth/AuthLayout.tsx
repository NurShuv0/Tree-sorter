import type { ReactNode } from 'react';
import { TreeBrand } from '../brand/TreeLogo';
import heroPlant3d from '@/assets/hero-plant-3d.webp';

interface AuthLayoutProps {
  children: ReactNode;
}

/**
 * Two-panel auth layout.
 * - Desktop: left branding panel + right form panel.
 * - Mobile: single-column form only.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* ── Left branding panel (desktop only) ────────────────────────── */}
      <div className="hidden lg:flex lg:w-[42%] xl:w-[45%] flex-col justify-between bg-[#123D2A] p-12 relative overflow-hidden">
        {/* Decorative soft emerald glow & rings */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#218C52]/25 blur-3xl" />
          <div className="absolute top-1/3 -right-16 w-72 h-72 rounded-full bg-[#63B77A]/15 blur-2xl" />
          <div className="absolute -bottom-20 left-1/4 w-80 h-80 rounded-full bg-white/[0.04]" />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center">
          <TreeBrand size="lg" variant="inverted" />
        </div>

        {/* Hero text */}
        <div className="relative z-10 space-y-6">
          {/* 3D botanical plant preview */}
          <div className="w-36 h-40 select-none" aria-hidden="true">
            <img
              src={heroPlant3d}
              alt=""
              className="w-full h-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.32)]"
            />
          </div>
          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight">
            Your personal<br />plant companion
          </h1>
          <p className="text-lg text-white/80 leading-relaxed max-w-sm">
            Identify plants, track your favourites, get expert advice from our AI Tree Guide,
            and keep your garden thriving — all in one place.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 pt-2">
            {['🌿 Plant Library', '🌦 Weather', '🤖 AI Guide', '🔍 Disease Scan'].map((f) => (
              <span
                key={f}
                className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-sm text-white/90 backdrop-blur-sm"
              >
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-xs text-white/50">
          © {new Date().getFullYear()} Tree++. All rights reserved.
        </p>
      </div>

      {/* ── Right form panel ───────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        {/* Mobile-only logo */}
        <div className="mb-8 flex items-center lg:hidden">
          <TreeBrand size="md" />
        </div>

        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
