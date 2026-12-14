import { motion } from 'framer-motion';
import type { Stat } from '../lib/types';

export default function StatsBand({ stats }: { stats: Stat[] }) {
  return (
    <section className="border-b border-ink-900/10 bg-bone-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-x-8 gap-y-8 py-12 sm:grid-cols-2 lg:grid-cols-5 lg:py-14">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.id}
              initial={{ y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="border-t border-ink-900/15 pt-4"
            >
              <p className="display text-3xl text-ink-950">{stat.value}</p>
              <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink-900">{stat.label}</p>
              {stat.detail && <p className="mt-1.5 text-xs leading-relaxed text-ink-400">{stat.detail}</p>}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
