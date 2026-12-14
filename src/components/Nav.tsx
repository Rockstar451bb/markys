import { useEffect, useState } from 'react';
import { Menu, X, Truck } from 'lucide-react';
import type { Contact } from '../lib/contact';
import ContactLinks from './ContactLinks';

const LINKS = [
  { href: '#rates', label: 'Rates' },
  { href: '#contact', label: 'Get a quote' },
];

type Props = {
  brand: string;
  contact: Contact;
};

export default function Nav({ brand, contact }: Props) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? 'border-b border-white/10 bg-ink-950/95 backdrop-blur' : 'bg-ink-950/80 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center bg-signal text-ink-950">
            <Truck className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <span className="display text-lg tracking-wide text-bone-50 sm:text-xl">
            {brand.split(' ')[0]}{' '}
            <span className="text-signal">{brand.split(' ').slice(1).join(' ')}</span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium uppercase tracking-[0.14em] text-ink-200 transition hover:text-signal"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <ContactLinks contact={contact} size="sm" />
          <a
            href="#contact"
            className="rounded-md bg-signal px-4 py-2.5 text-[13px] font-bold uppercase tracking-[0.12em] text-ink-950 transition hover:bg-white"
          >
            Get estimate
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-bone-50 lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-ink-950 px-4 pb-5 pt-4 lg:hidden">
          <nav className="flex flex-col">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-white/5 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-bone-50"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-400">
              Message me
            </span>
            <ContactLinks contact={contact} size="sm" />
          </div>
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="mt-4 block rounded-md bg-signal px-4 py-3 text-center text-sm font-bold uppercase tracking-[0.12em] text-ink-950"
          >
            Get estimate
          </a>
        </div>
      )}
    </header>
  );
}
