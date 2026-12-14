import { Star } from 'lucide-react';
import type { Testimonial } from '../lib/types';

type Props = {
  testimonials: Testimonial[];
  proof: string;
};

function trim(quote: string, max = 120): string {
  const clean = quote.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 40 ? lastSpace : max)}...`;
}

export default function ProofStrip({ testimonials, proof }: Props) {
  const picks = testimonials.slice(0, 3);
  if (!picks.length) return null;

  return (
    <section className="border-b border-ink-900/10 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-ink-900/10 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-signal text-signal" />
              ))}
            </span>
            <p className="text-sm font-bold tracking-tight text-ink-950">{proof}</p>
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-400">
            100+ licensed carriers &middot; Quotes in about 15 minutes
          </p>
        </div>

        <div className="grid gap-6 py-8 sm:grid-cols-3 sm:gap-8">
          {picks.map((t) => (
            <figure key={t.id}>
              <blockquote className="text-sm leading-relaxed text-ink-700">&ldquo;{trim(t.quote)}&rdquo;</blockquote>
              <figcaption className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-ink-400">
                {t.author} &middot; {t.location}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
