export function Logo({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- vector wordmark
    <img className={className} src="/brand/wordmark.svg" alt="Stillward" width={940} height={148} />
  );
}
