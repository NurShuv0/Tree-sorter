import { Link } from 'react-router';
import {
  Leaf,
  Bot,
  ScanSearch,
  CloudSun,
  Heart,
  Github,
  Twitter,
  Instagram,
  Mail,
  MapPin,
} from 'lucide-react';

// ── Navigation columns ────────────────────────────────────────────────────────

const EXPLORE_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/plants', label: 'Browse Plants' },
  { href: '/weather', label: 'Live Weather' },
  { href: '/favorites', label: 'My Favourites' },
];

const TOOLS_LINKS = [
  { href: '/tree-assistant', label: 'AI Tree Guide', icon: Bot },
  { href: '/disease-scan', label: 'Disease Scanner', icon: ScanSearch },
  { href: '/weather', label: 'Weather Page', icon: CloudSun },
  { href: '/favorites', label: 'Favourites', icon: Heart },
];

const ACCOUNT_LINKS = [
  { href: '/login', label: 'Sign In' },
  { href: '/register', label: 'Create Account' },
  { href: '/profile', label: 'My Profile' },
  { href: '/forgot-password', label: 'Reset Password' },
];

const SOCIAL_LINKS = [
  {
    href: 'https://github.com/NurShuv0/Tree-sorter',
    label: 'GitHub',
    icon: Github,
  },
  {
    href: 'https://twitter.com',
    label: 'Twitter / X',
    icon: Twitter,
  },
  {
    href: 'https://instagram.com',
    label: 'Instagram',
    icon: Instagram,
  },
];

// ── Component ─────────────────────────────────────────────────────────────────

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      aria-label="Site footer"
      className="mt-auto border-t bg-card"
    >
      {/* ── Main grid ─────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand column */}
          <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-1">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-2.5 w-fit group"
              aria-label="Tree++ home"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary transition-transform duration-300 group-hover:scale-110">
                <Leaf className="size-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-semibold text-foreground">Tree++</span>
            </Link>

            {/* Tagline */}
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Your intelligent plant companion — browse hundreds of plants, diagnose
              diseases instantly, chat with an AI guide, and track live weather for
              smarter gardening.
            </p>

            {/* Contact */}
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <a
                href="mailto:nurshuv0.10@gmail.com"
                className="flex items-center gap-2 transition-colors hover:text-primary w-fit"
              >
                <Mail className="size-4 shrink-0" />
                nurshuv0.10@gmail.com
              </a>
              <span className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0" />
                Bangladesh
              </span>
            </div>

            {/* Social icons */}
            <div className="flex items-center gap-2 mt-1">
              {SOCIAL_LINKS.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-all duration-200 hover:border-primary/50 hover:bg-primary/10 hover:text-primary hover:scale-110"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Explore links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-foreground">
              Explore
            </h3>
            <ul className="flex flex-col gap-2.5">
              {EXPLORE_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    to={href}
                    className="text-sm text-muted-foreground transition-colors duration-200 hover:text-primary hover:translate-x-0.5 inline-block"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tools links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-foreground">
              Tools
            </h3>
            <ul className="flex flex-col gap-2.5">
              {TOOLS_LINKS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    to={href}
                    className="flex items-center gap-2 text-sm text-muted-foreground transition-colors duration-200 hover:text-primary group w-fit"
                  >
                    <Icon className="size-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-foreground">
              Account
            </h3>
            <ul className="flex flex-col gap-2.5">
              {ACCOUNT_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    to={href}
                    className="text-sm text-muted-foreground transition-colors duration-200 hover:text-primary inline-block"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ────────────────────────────────────────────── */}
      <div className="border-t border-border">
        <div className="container mx-auto flex flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row">
          <p className="text-xs text-muted-foreground text-center sm:text-left">
            © {year} Tree++. All rights reserved. Built with{' '}
            <span className="text-primary" aria-label="love">♥</span> for plant lovers.
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block size-1.5 rounded-full bg-primary animate-pulse"
                aria-hidden="true"
              />
              Live weather &amp; AI powered
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
