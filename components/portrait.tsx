/** Stands in for a photo until there are real ones. */
export function Portrait({ name, className }: { name: string; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-t-full rounded-b-xl bg-forest font-display font-bold text-gold ${className}`}
    >
      {name.charAt(0)}
    </span>
  );
}
