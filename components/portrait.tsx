import Image from "next/image";

type Props = { name: string; photo?: string | null; className: string };

/** A butler's photo, or the first letter of the name until there is one. */
export function Portrait({ name, photo, className }: Props) {
  if (photo) {
    return (
      <span className={`relative block shrink-0 overflow-hidden rounded-t-full rounded-b-xl bg-forest ${className}`}>
        <Image src={photo} alt="" fill sizes="160px" className="object-cover" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-t-full rounded-b-xl bg-forest font-display font-bold text-gold ${className}`}
    >
      {name.charAt(0)}
    </span>
  );
}
