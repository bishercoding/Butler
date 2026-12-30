export function Logo({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-display text-2xl font-bold">
      <svg viewBox="4 9 24 14" className="h-4 w-7" aria-hidden="true">
        <path d="M5 10v12l9-4v-4zM27 10v12l-9-4v-4z" fill="var(--color-bronze)" />
        <rect x="13" y="12.5" width="6" height="7" rx="1.5" fill="currentColor" />
      </svg>
      {name}
    </span>
  );
}
