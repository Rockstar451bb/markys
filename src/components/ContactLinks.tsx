import { Send, MessageCircle, Smartphone } from 'lucide-react';
import type { Contact } from '../lib/contact';

type Props = {
  contact: Contact;
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md';
};

export default function ContactLinks({ contact, tone = 'dark', size = 'md' }: Props) {
  const items = [
    {
      label: 'Telegram',
      href: contact.telegramHref,
      Icon: Send,
      hover: 'hover:border-signal hover:text-signal',
    },
    {
      label: 'WhatsApp',
      href: contact.whatsappHref,
      Icon: MessageCircle,
      hover: 'hover:border-mint hover:text-mint',
    },
    {
      label: 'Text message',
      href: contact.smsHref,
      Icon: Smartphone,
      hover: 'hover:border-flame hover:text-flame',
    },
  ];

  const base = tone === 'dark' ? 'border-white/15 text-ink-200' : 'border-ink-900/15 text-ink-600';
  const box = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';
  const glyph = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div className="flex items-center gap-2">
      {items.map((item) => (
        <a
          key={item.label}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          aria-label={item.label}
          title={item.label}
          className={`flex ${box} items-center justify-center rounded-md border ${base} transition ${item.hover}`}
        >
          <item.Icon className={glyph} />
        </a>
      ))}
    </div>
  );
}
