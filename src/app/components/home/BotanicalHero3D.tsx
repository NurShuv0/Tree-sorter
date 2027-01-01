import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { Droplets, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import heroPlant3d from '@/assets/hero-plant-3d.webp';

interface ParticleConfig {
  id: number;
  size: number;
  top: string;
  left: string;
  driftX: string;
  driftY: string;
  duration: string;
  delay: string;
  kind: 'dot' | 'leaf';
}

const PARTICLES: ParticleConfig[] = [
  { id: 1, size: 7, top: '12%', left: '14%', driftX: '10px', driftY: '-20px', duration: '8s', delay: '0s', kind: 'dot' },
  { id: 2, size: 5, top: '24%', left: '84%', driftX: '-12px', driftY: '-18px', duration: '10s', delay: '1.2s', kind: 'dot' },
  { id: 3, size: 9, top: '42%', left: '8%', driftX: '14px', driftY: '-16px', duration: '9.5s', delay: '0.6s', kind: 'leaf' },
  { id: 4, size: 6, top: '62%', left: '88%', driftX: '-10px', driftY: '-22px', duration: '8.5s', delay: '2.1s', kind: 'dot' },
  { id: 5, size: 8, top: '18%', left: '72%', driftX: '9px', driftY: '-14px', duration: '11s', delay: '1.8s', kind: 'leaf' },
  { id: 6, size: 5, top: '76%', left: '16%', driftX: '12px', driftY: '-18px', duration: '9s', delay: '0.9s', kind: 'dot' },
  { id: 7, size: 4, top: '34%', left: '92%', driftX: '-8px', driftY: '-16px', duration: '7.5s', delay: '2.6s', kind: 'dot' },
  { id: 8, size: 7, top: '8%', left: '46%', driftX: '8px', driftY: '-14px', duration: '10.5s', delay: '0.4s', kind: 'dot' },
];

/**
 * Interactive 3D-style animated botanical centerpiece for the Tree++ homepage hero.
 * Combines a studio-rendered transparent 3D potted Monstera/Ficus asset with
 * mouse-tracking perspective tilt, layered depth halos, organic breeze sway,
 * drifting botanical particles, and subtle glassmorphic AI status chips.
 */
export function BotanicalHero3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 20, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 20, mass: 0.6 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const cardShiftX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const cardShiftY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const glowShiftX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const glowShiftY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const oppositeShiftX = useTransform(smoothX, [-0.5, 0.5], [7, -7]);
  const oppositeShiftY = useTransform(smoothY, [-0.5, 0.5], [6, -6]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(x);
    pointerY.set(y);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto flex w-full max-w-[340px] items-center justify-center sm:max-w-[430px] lg:max-w-[530px] aspect-[5/5.4] select-none"
      style={{ perspective: '1200px' }}
    >
      {/* Back ambient glow aura */}
      <motion.div
        aria-hidden="true"
        style={shouldReduceMotion ? undefined : { x: glowShiftX, y: glowShiftY }}
        className="pointer-events-none absolute inset-[8%] rounded-full"
      >
        <div
          className="animate-hero-glow size-full rounded-full"
          style={{
            background:
              'radial-gradient(circle at 52% 45%, rgba(99, 183, 122, 0.34) 0%, rgba(33, 140, 82, 0.14) 42%, rgba(245, 250, 245, 0) 74%)',
            filter: 'blur(22px)',
          }}
        />
      </motion.div>

      {/* Architectural orbital rings for subtle SaaS depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[7%] rounded-full border border-primary/15 dark:border-primary/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[16%] rounded-full border border-dashed border-primary/18 dark:border-primary/22"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[23%] rounded-full bg-gradient-to-b from-white/75 via-white/35 to-primary/[0.06] dark:from-white/[0.06] dark:via-white/[0.02] dark:to-primary/[0.08] backdrop-blur-[2px] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
      />

      {/* Soft drifting botanical particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            className="animate-hero-particle absolute block"
            style={
              {
                top: p.top,
                left: p.left,
                '--drift-x': p.driftX,
                '--drift-y': p.driftY,
                '--duration': p.duration,
                '--delay': p.delay,
              } as React.CSSProperties
            }
          >
            {p.kind === 'leaf' ? (
              <svg
                width={p.size * 1.9}
                height={p.size * 1.9}
                viewBox="0 0 18 18"
                fill="none"
                className="text-primary/50 dark:text-[#7ED093]/55 drop-shadow-[0_2px_6px_rgba(33,140,82,0.22)]"
              >
                <path
                  d="M15.2 2.8C10.5 3.1 4.2 5.9 2.8 14.5C11.4 13.4 14.5 7.9 15.2 2.8Z"
                  fill="currentColor"
                />
                <path
                  d="M3.2 14.2C6.4 10.6 9.8 7.5 14 4.2"
                  stroke="#FFFFFF"
                  strokeOpacity="0.65"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <span
                className="block rounded-full bg-gradient-to-br from-[#8DE0A3] to-primary/70 shadow-[0_0_12px_rgba(99,183,122,0.55)]"
                style={{ width: p.size, height: p.size }}
              />
            )}
          </span>
        ))}
      </div>

      {/* 3D tilt stage holding plant, shadow, and floating chips */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={
          shouldReduceMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className="group relative flex size-full items-center justify-center"
      >
        {/* Dynamic levitation ground shadow beneath ceramic pot */}
        <div
          aria-hidden="true"
          className="animate-hero-shadow pointer-events-none absolute bottom-[6.5%] left-1/2 h-[7%] w-[46%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(18, 61, 42, 0.42) 0%, rgba(18, 61, 42, 0.14) 55%, rgba(18, 61, 42, 0) 78%)',
            filter: 'blur(9px)',
          }}
        />

        {/* Plant visual with subtle float + breeze sway */}
        <div
          className="animate-hero-float relative z-10 flex h-full w-full items-center justify-center p-2 sm:p-4"
          style={{ transform: 'translateZ(26px)' }}
        >
          <div className="animate-hero-sway flex h-full w-full items-center justify-center">
            <img
              src={heroPlant3d}
              alt="Lush 3D Monstera and Ficus botanical plant in a fluted ceramic pot"
              className="h-auto max-h-[92%] w-auto max-w-[92%] object-contain drop-shadow-[0_24px_38px_rgba(18,61,42,0.18)] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              loading="eager"
              decoding="async"
              draggable={false}
            />
          </div>
        </div>

        {/* Floating glassmorphic chip: Top Left — AI Health */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -18, y: -8 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          style={
            shouldReduceMotion
              ? undefined
              : {
                  x: cardShiftX,
                  y: cardShiftY,
                  transform: 'translateZ(56px)',
                }
          }
          className="hidden sm:flex absolute left-0 top-[20%] z-20 items-center gap-2.5 rounded-2xl border border-white/75 dark:border-white/15 bg-white/82 dark:bg-[#13261D]/82 px-3.5 py-2.5 shadow-[0_14px_34px_rgba(18,61,42,0.12)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5"
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#218C52] to-[#123D2A] text-white shadow-sm">
            <ShieldCheck className="size-4.5" />
          </div>
          <div className="leading-tight">
            <p className="text-[11px] font-medium text-muted-foreground">Plant Health</p>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-foreground">98% Optimal</span>
              <span className="size-1.5 rounded-full bg-[#218C52] animate-pulse" aria-hidden="true" />
            </div>
          </div>
        </motion.div>

        {/* Floating glassmorphic chip: Top Right — AI Scanner */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 18, y: -6 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.7, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
          style={
            shouldReduceMotion
              ? undefined
              : {
                  x: oppositeShiftX,
                  y: oppositeShiftY,
                  transform: 'translateZ(48px)',
                }
          }
          className="hidden sm:flex absolute right-1 top-[10%] z-20 items-center gap-2 rounded-full border border-white/75 dark:border-white/15 bg-white/82 dark:bg-[#13261D]/82 px-3.5 py-2 shadow-[0_12px_28px_rgba(18,61,42,0.10)] backdrop-blur-md"
        >
          <Sparkles className="size-3.5 text-primary" />
          <span className="text-xs font-semibold text-foreground">AI Diagnostics Ready</span>
        </motion.div>

        {/* Floating glassmorphic chip: Bottom Right — Environment */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 16, y: 14 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={
            shouldReduceMotion
              ? undefined
              : {
                  x: cardShiftX,
                  y: cardShiftY,
                  transform: 'translateZ(62px)',
                }
          }
          className="hidden sm:flex absolute bottom-[16%] right-0 z-20 items-center gap-3 rounded-2xl border border-white/75 dark:border-white/15 bg-white/82 dark:bg-[#13261D]/82 px-3.5 py-2.5 shadow-[0_14px_34px_rgba(18,61,42,0.12)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-1.5">
            <span className="flex size-7 items-center justify-center rounded-lg bg-[#E4F3E8] dark:bg-[#1B392A] text-primary">
              <Droplets className="size-3.5" />
            </span>
            <div className="leading-tight">
              <p className="text-[10px] font-medium text-muted-foreground">Humidity</p>
              <p className="text-xs font-bold text-foreground">64%</p>
            </div>
          </div>
          <span className="h-7 w-px bg-border" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <span className="flex size-7 items-center justify-center rounded-lg bg-[#FEF6DF] dark:bg-[#3A3117] text-[#B7820A] dark:text-[#F4C95D]">
              <Sun className="size-3.5" />
            </span>
            <div className="leading-tight">
              <p className="text-[10px] font-medium text-muted-foreground">Sunlight</p>
              <p className="text-xs font-bold text-foreground">Ideal</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
