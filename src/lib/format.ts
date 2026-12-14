export function money(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '-';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function digitsOnly(value: string): string {
  return (value || '').replace(/\D/g, '');
}

export function telegramLink(handle: string): string {
  const raw = (handle || '').trim();
  const digits = raw.replace(/\D/g, '');
  // Phone-based Telegram chat: https://t.me/+<country code><number>
  if (digits.length >= 8) return `https://t.me/+${digits}`;
  return `https://t.me/${raw.replace(/^@/, '')}`;
}

export function whatsappLink(number: string, text: string): string {
  return `https://wa.me/${digitsOnly(number)}?text=${encodeURIComponent(text)}`;
}

export function mailtoLink(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function prettyDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
