/** Indeterminate progress bar for a list or page that is still loading. */
export function LoadingBar({ label = "লোড হচ্ছে" }: { label?: string }) {
  return (
    <div role="progressbar" aria-label={label} className="h-1 w-full overflow-hidden rounded-full bg-primary-soft">
      <div className="loading-bar h-full w-1/3 rounded-full bg-primary" />
    </div>
  );
}
