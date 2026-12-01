import Link from 'next/link';
import { cn } from '@/lib/utils';

/**
 * A short label and a line of text links under a rule — «Le occasioni:
 * Feste private · Matrimoni · …». The way a page hands the reader on to the
 * pages next to it without a block of its own: the service page to the five
 * parties, a party page to the others, «Chi sono» and «Collaboriamo» to the
 * service (docs/20, I4). Renders nothing without links.
 */
export function LinkRow({
  label,
  links,
  className,
}: {
  label: string;
  links: { label: string; href: string }[];
  className?: string;
}) {
  if (!links.length) return null;
  return (
    <p
      className={cn(
        'flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-6 text-sm text-ink-3',
        className,
      )}
    >
      <span>{label}</span>
      {links.map((link) => (
        <Link key={link.href} href={link.href} className="tap-target link-line text-ink-2 transition-colors hover:text-ink">
          {link.label}
        </Link>
      ))}
    </p>
  );
}
