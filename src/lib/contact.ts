import type { SiteData } from './types';
import { mailtoLink, telegramLink, whatsappLink } from './format';
import { settingValue } from './rates';

export type Contact = {
  telegram: string;
  telegramDisplay: string;
  telegramHref: string;
  smsHref: string;
  whatsapp: string;
  whatsappHref: string;
  email: string;
  emailDisplay: string;
  mailHref: string;
  phone: string;
  phoneHref: string;
  hours: string;
  responseTime: string;
  city: string;
  quoteSubject: string;
  telegramPrefill: (message: string) => string;
  whatsappPrefill: (message: string) => string;
  smsPrefill: (message: string) => string;
};

export function contactFrom(site: SiteData | null): Contact {
  const telegram = settingValue(site, 'telegram', '+19179440184');
  const whatsapp = settingValue(site, 'whatsapp', '19179440184');
  const email = settingValue(site, 'email', 'quotes@markysmoving.com');
  const phone = settingValue(site, 'phone_display', '(917) 944-0184');
  const hours = settingValue(site, 'service_hours', 'Mon-Sat, 7am - 9pm');
  const responseTime = settingValue(site, 'response_time', 'Replies in under 15 minutes');
  const city = settingValue(site, 'city', 'New York, NY');
  const brand = settingValue(site, 'brand_name', "Marky's Moving");
  const quoteSubject = `${brand} moving quote`;
  const telegramDigits = (telegram || '').replace(/\D/g, '');
  const whatsappDigits = (whatsapp || '').replace(/\D/g, '');
  const telegramDisplay = telegramDigits.length >= 8 ? phone : telegram || phone;
  const emailDisplay = email.includes('@') ? email.split('@')[1] : email;

  return {
    telegram,
    telegramDisplay,
    telegramHref: telegramLink(telegram),
    whatsapp,
    whatsappHref: whatsappLink(whatsapp, `Hi ${brand} - I'd like a moving quote for NYC.`),
    email,
    emailDisplay,
    mailHref: mailtoLink(
      email,
      quoteSubject,
      `Hi ${brand},\n\nI'd like a moving quote.\n\nPickup:\nDrop-off:\nMove date:\nSize:\n\nThanks!`,
    ),
    phone,
    phoneHref: `tel:${whatsappDigits}`,
    smsHref: `sms:${whatsappDigits}?body=${encodeURIComponent(`Hi ${brand} - I'd like a moving quote.`)}`,
    hours,
    responseTime,
    city,
    quoteSubject,
    telegramPrefill: (message: string) =>
      `https://t.me/+${telegramDigits}?text=${encodeURIComponent(message)}`,
    whatsappPrefill: (message: string) =>
      `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`,
    smsPrefill: (message: string) =>
      `sms:${whatsappDigits}?body=${encodeURIComponent(message)}`,
  };
}
