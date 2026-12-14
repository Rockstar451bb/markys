import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Clock3, BadgeDollarSign } from 'lucide-react';
import type { SiteData } from '../lib/types';
import type { Contact } from '../lib/contact';
import { money } from '../lib/format';
import { settingValue } from '../lib/rates';

type Props = {
  site: SiteData;
  contact: Contact;
};

export default function Hero({ site, contact }: Props) {
  const network = settingValue(site, 'network_size', '100+');
  const coverage = settingValue(site, 'coverage_note', 'Most affordable moving rates in NYC, Long Island and White Plains');
  const riskReversal = settingValue(
    site,
    'risk_reversal',
    'If the lowest quote is not right, I keep shopping for more options.',
  );
  const proof = settingValue(site, 'proof_rating', '4.9/5 from 120+ NYC moves');

  const anchorBand =
    site.bands.find((b) => b.distance_tier === 'Under 15 miles' && b.truck_size === '16ft Truck') ||
    site.bands[0];
  const marketLow = anchorBand ? Math.round(Number(anchorBand.price_low) * 1.18) : 0;
  const marketHigh = anchorBand ? Math.round(Number(anchorBand.price_high) * 1.27) : 0;

  return (
    <section id="top" className="relative overflow-hidden bg-ink-950 text-bone-50">
      <div className="absolute inset-0">
        <img
          src={`${import.meta.env.BASE_URL}images/hero-nyc-move.jpg`}
          alt="Moving truck on a New York City street"
          className="h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/85 via-ink-950/92 to-ink-950" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-36 lg:px-8 lg:pt-40">
        <div className="grid items-center gap-12 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-signal">
                Moving rates &middot; New York City
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05 }}
              className="display mt-7 text-[clamp(2.4rem,7vw,4.6rem)] text-bone-50"
            >
              NYC moving rates,
              <br />
              narrowed down to the
              <br />
              <span className="text-signal">most affordable.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="mt-7 max-w-xl text-base leading-relaxed text-ink-200 sm:text-lg"
            >
              I have a network of licensed carriers across New York City, Long Island and White Plains, so I
              can compare real quotes and find you the most affordable rate for your move.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-signal px-7 py-4 text-sm font-bold uppercase tracking-[0.14em] text-ink-950 transition hover:bg-white"
              >
                Get my estimate <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#rates"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-white/25 px-7 py-4 text-sm font-bold uppercase tracking-[0.14em] text-bone-50 transition hover:border-signal hover:text-signal"
              >
                See today&apos;s rates
              </a>
            </motion.div>

            {anchorBand && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.24 }}
                className="mt-6 max-w-xl border-l-2 border-signal pl-4 text-sm leading-relaxed text-ink-200"
              >
                Brooklyn to Manhattan, 2-bed:{' '}
                <span className="font-bold text-bone-50">
                  {money(anchorBand.price_low)}&ndash;{money(anchorBand.price_high)}
                </span>{' '}
                <span className="text-ink-400">
                  &middot; typical first quote {money(marketLow)}&ndash;{money(marketHigh)}
                </span>
              </motion.p>
            )}

            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.26 }}
              className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold uppercase tracking-[0.12em] text-ink-400"
            >
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-mint" /> Licensed carriers only
              </li>
              <li className="flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-mint" /> {contact.responseTime}
              </li>
              <li className="flex items-center gap-2">
                <BadgeDollarSign className="h-4 w-4 text-mint" /> Most affordable rates
              </li>
            </motion.ul>

            <p className="mt-5 text-xs text-ink-400">
              {proof} &middot; {riskReversal}
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="xl:col-span-5"
          >
            <div className="rounded-xl border border-white/15 bg-ink-900/90 p-6 sm:p-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-signal">What you get</p>
              <h2 className="display mt-2 text-2xl text-bone-50">One number, one mover</h2>

              <ul className="mt-6 space-y-4 border-t border-white/10 pt-5">
                {[
                  `${network} licensed carriers in my network`,
                  'Real all-in quotes, no teaser rates or surprise fees',
                  'You talk to the mover directly, no call centre in between',
                  'Telegram, WhatsApp, text or email - whichever you use',
                  riskReversal,
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3 text-sm leading-relaxed text-ink-200">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                    {line}
                  </li>
                ))}
              </ul>

              <a
                href="#contact"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-md bg-signal px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-ink-950 transition hover:bg-white"
              >
                Send me the move details
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
