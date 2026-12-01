export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-extrabold tracking-tight ${className}`}>
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
        <rect width="32" height="32" rx="9" fill="var(--color-brand-600)" />
        <path d="M8 22a8 8 0 0 1 16 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <circle cx="16" cy="11" r="3.2" fill="var(--color-sun-400)" />
      </svg>
      <span className="text-[1.4rem] leading-none">roomi</span>
    </span>
  );
}
