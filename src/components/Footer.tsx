import { Truck, Mail } from 'lucide-react';
import type { Contact } from '../lib/contact';
import ContactLinks from './ContactLinks';

type Props = {
  contact: Contact;
  brand: string;
};

export default function Footer({ contact, brand }: Props) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink-950 pt-16 text-bone-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center bg-signal text-ink-950">
                <Truck className="h-5 w-5" strokeWidth={2.4} />
              </span>
              <span className="display text-xl">
                {brand.split(' ')[0]}{' '}
                <span className="text-signal">{brand.split(' ').slice(1).join(' ')}</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-signal">Email</p>
            <ul className="mt-4 space-y-3 text-sm text-ink-400">
              <li>
                <a href={contact.mailHref} className="transition hover:text-bone-50">
                  {contact.emailDisplay}
                </a>
              </li>
              <li className="pt-1 text-xs text-ink-600">{contact.hours}</li>
              <li className="text-xs text-ink-600">{contact.city}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={contact.phoneHref}
              className="display text-2xl text-bone-50 transition hover:text-signal sm:text-3xl"
            >
              {contact.phone}
            </a>
            <ContactLinks contact={contact} size="md" />
          </div>
          <p className="text-xs text-ink-600">Telegram &middot; WhatsApp &middot; Text message</p>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-7 text-xs text-ink-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {brand}. Not a motor carrier. I connect you with licensed movers.
          </p>
          <p className="inline-flex items-center gap-2">
            <Mail className="h-3.5 w-3.5" /> Estimates are non-binding until a licensed carrier confirms the
            quote.
          </p>
        </div>
      </div>
    </footer>
  );
}
