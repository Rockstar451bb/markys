import { motion } from 'framer-motion';
import type { Band } from '../lib/types';
import { money } from '../lib/format';

type Props = {
  bands: Band[];
  bigNameNote: string;
};

export default function RateTable({ bands, bigNameNote }: Props) {
  const tiers = Array.from(new Set(bands.map((b) => b.distance_tier)));
  const trucks = Array.from(new Set(bands.map((b) => b.truck_size)));

  return (
    <section id="rates" className="bg-bone-100 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-flame">Rate card</p>
            <h2 className="display mt-3 text-[clamp(2.2rem,5.4vw,3.4rem)] text-ink-950">
              Rates by truck size &amp; mileage
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-600">
            Compare planning estimates by truck size and one-way mileage. A licensed carrier confirms your
            actual quote based on the move date, inventory, access, and requested services.
          </p>
        </div>

        <motion.div
          initial={{ y: 16 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.45 }}
          className="mt-10 overflow-x-auto rounded-lg border border-ink-900/10 bg-white"
        >
          <table className="w-full min-w-[960px] border-collapse text-left">
            <thead>
              <tr className="border-b border-ink-900/10 bg-ink-950 text-bone-50">
                <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-[0.18em]">Truck</th>
                {tiers.map((tier) => (
                  <th
                    key={tier}
                    className="px-5 py-4 text-[11px] font-bold uppercase tracking-[0.18em] text-signal"
                  >
                    {tier}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {trucks.map((truck) => (
                <tr key={truck} className="border-b border-ink-900/8 last:border-0">
                  <th className="px-5 py-5 align-top">
                    <span className="block text-sm font-bold text-ink-950">{truck}</span>
                    <span className="mt-1 block text-[11px] uppercase tracking-[0.14em] text-ink-400">
                      {bands.find((b) => b.truck_size === truck)?.movers ?? 2} movers
                    </span>
                  </th>
                  {tiers.map((tier) => {
                    const band = bands.find((b) => b.distance_tier === tier && b.truck_size === truck);
                    return (
                      <td key={tier} className="px-5 py-5 align-top">
                        {band ? (
                          <>
                            <span className="display block text-lg text-ink-950">
                              {money(band.price_low)}&ndash;{money(band.price_high)}
                            </span>
                            <span className="mt-1 block text-[11px] uppercase tracking-[0.14em] text-ink-400">
                              {band.hours} hr min
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-ink-400">-</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {bigNameNote && (
          <p className="mt-4 rounded-md border border-flame/30 bg-flame/5 px-4 py-3 text-sm leading-relaxed text-ink-700">
            {bigNameNote}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-ink-400">
            Planning estimates interpolate the supplied 10ft and 26ft rates for other truck sizes, then apply
            mileage factors of 1.00x, 1.12x, 1.25x, and 1.50x. They are not competitor quotes or guaranteed
            prices; routes over 50 miles need a route-specific quote.
          </p>
          <a
            href="#contact"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-ink-950 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-bone-50 transition hover:bg-signal hover:text-ink-950"
          >
            Get this rate on your move
          </a>
        </div>
      </div>
    </section>
  );
}
