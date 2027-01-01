import { cn } from '../ui/utils';

interface TreeLogoMarkProps {
  className?: string;
  variant?: 'default' | 'inverted';
}

/**
 * Custom geometric Tree++ brand mark.
 * Combines a sculpted botanical canopy/leaf silhouette with precision neural
 * branch nodes and a subtle "+" spark representing Tree++ AI intelligence.
 */
export function TreeLogoMark({ className, variant = 'default' }: TreeLogoMarkProps) {
  const gradBgId = variant === 'inverted' ? 'treepp-inv-bg' : 'treepp-bg';
  const gradLeafId = variant === 'inverted' ? 'treepp-inv-leaf' : 'treepp-leaf';
  const nodeColor = variant === 'inverted' ? '#123D2A' : '#123D2A';
  const plusColor = variant === 'inverted' ? '#123D2A' : '#C9F7D5';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-9 shrink-0', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradBgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          {variant === 'inverted' ? (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E1F6E7" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#123D2A" />
              <stop offset="58%" stopColor="#218C52" />
              <stop offset="100%" stopColor="#48A86C" />
            </>
          )}
        </linearGradient>
        <linearGradient id={gradLeafId} x1="18" y1="12" x2="46" y2="50" gradientUnits="userSpaceOnUse">
          {variant === 'inverted' ? (
            <>
              <stop offset="0%" stopColor="#123D2A" />
              <stop offset="100%" stopColor="#218C52" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#D7F5DF" />
            </>
          )}
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${gradBgId})`} />
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="15"
        stroke={variant === 'inverted' ? '#218C52' : '#FFFFFF'}
        strokeOpacity={variant === 'inverted' ? '0.18' : '0.2'}
        strokeWidth="1.5"
      />

      {/* Sculpted leaf-tree canopy with precision neural vein channels */}
      <path
        d="M32 10C22.4 17.8 16 26.8 16 36.2C16 44.5 22.3 50.6 30.2 51.6V40.8L22.5 34.8C21.8 34.2 21.7 33.1 22.3 32.4C22.9 31.7 23.9 31.6 24.6 32.2L30.2 36.6V26.2L25.4 22.5C24.7 21.9 24.6 20.9 25.1 20.2C25.7 19.5 26.7 19.4 27.4 19.9L30.2 22.1V17.4C30.2 16.4 31 15.6 32 15.6C33 15.6 33.8 16.4 33.8 17.4V28.4L39.4 24C40.1 23.4 41.1 23.5 41.7 24.2C42.3 24.9 42.2 26 41.5 26.6L33.8 32.6V51.6C41.7 50.6 48 44.5 48 36.2C48 26.8 41.6 17.8 32 10Z"
        fill={`url(#${gradLeafId})`}
      />

      {/* Subtle AI node dots embedded in the vein terminals */}
      <circle cx="32" cy="17.4" r="2.2" fill={variant === 'inverted' ? '#EBF9EE' : nodeColor} />
      <circle cx="23.5" cy="33.5" r="1.9" fill={variant === 'inverted' ? '#EBF9EE' : nodeColor} />
      <circle cx="40.5" cy="25.3" r="1.9" fill={variant === 'inverted' ? '#EBF9EE' : nodeColor} />

      {/* Precision "+" spark for Tree++ */}
      <path
        d="M49 12V19M45.5 15.5H52.5"
        stroke={plusColor}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface TreeBrandProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'inverted';
  hideTextOnMobile?: boolean;
  className?: string;
}

/**
 * Full Tree++ brand lockup: custom SVG mark + refined SaaS wordmark.
 */
export function TreeBrand({
  size = 'md',
  variant = 'default',
  hideTextOnMobile = false,
  className,
}: TreeBrandProps) {
  const iconSize = size === 'sm' ? 'size-8' : size === 'lg' ? 'size-11' : 'size-9';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-[1.15rem]';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <TreeLogoMark
        variant={variant}
        className={cn(
          iconSize,
          'rounded-[10px] shadow-sm transition-transform duration-300 group-hover:scale-105'
        )}
      />
      <span
        className={cn(
          'font-bold tracking-[-0.03em] leading-none',
          textSize,
          variant === 'inverted' ? 'text-white' : 'text-foreground',
          hideTextOnMobile && 'hidden sm:inline-flex items-baseline',
          !hideTextOnMobile && 'inline-flex items-baseline'
        )}
        style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
      >
        <span>Tree</span>
        <span
          className={cn(
            'font-extrabold tracking-[-0.08em] ml-[1px]',
            variant === 'inverted' ? 'text-[#A8F0BE]' : 'text-primary'
          )}
        >
          ++
        </span>
      </span>
    </span>
  );
}
