import { TreeLogoMark } from '../brand/TreeLogo';

/**
 * Full-screen loading indicator displayed while AuthContext restores the
 * session from stored tokens. Prevents a flash of protected content.
 */
export function AuthLoadingScreen() {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background"
      role="status"
      aria-label="Loading your session…"
    >
      <div className="animate-pulse">
        <TreeLogoMark className="size-14 rounded-2xl shadow-md" />
      </div>
      <p className="text-sm font-medium text-muted-foreground animate-pulse">Loading Tree++…</p>
    </div>
  );
}
