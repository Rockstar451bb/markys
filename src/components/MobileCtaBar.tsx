import { Send, MessageCircle, Smartphone } from 'lucide-react';
import type { Contact } from '../lib/contact';

type Props = {
  contact: Contact;
};

export default function MobileCtaBar({ contact }: Props) {
  const items = [
    { label: 'Telegram', href: contact.telegramHref, Icon: Send, className: 'text-signal' },
    { label: 'WhatsApp', href: contact.whatsappHref, Icon: MessageCircle, className: 'text-mint' },
    { label: 'Text', href: contact.smsHref, Icon: Smartphone, className: 'text-flame' },
  ];

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-ink-900/10 bg-white sm:hidden">
      {items.map((item) => (
        <a
          key={item.label}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          aria-label={item.label}
          className={`flex flex-col items-center gap-1 border-r border-ink-900/10 py-3 text-[10px] font-bold uppercase tracking-[0.1em] ${item.className}`}
        >
          <item.Icon className="h-4 w-4" />
          {item.label}
        </a>
      ))}
      <a
        href="#contact"
        className="flex flex-col items-center gap-1 bg-signal py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-950"
      >
        <span className="text-sm leading-none">&rarr;</span>
        Quote
      </a>
    </div>
  );
}
