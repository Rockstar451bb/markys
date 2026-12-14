import { useState } from 'react';
import type { FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Send,
  Loader2,
  Check,
  Copy,
  Send as TelegramIcon,
  MessageCircle,
  Smartphone,
  Paperclip,
  X,
} from 'lucide-react';
import type { Contact } from '../lib/contact';
import type { Lead } from '../lib/types';
import { apiSend } from '../lib/api';
import { uploadVideo } from '../lib/upload';

type Props = {
  contact: Contact;
  brand: string;
  urgency: string;
};

type Via = 'telegram' | 'whatsapp' | 'imessage';

export default function Contact({ contact, brand, urgency }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [third, setThird] = useState('');
  const [moveDate, setMoveDate] = useState('');
  const [bedrooms, setBedrooms] = useState('2 Bedrooms');
  const [floors, setFloors] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [via, setVia] = useState<Via>('whatsapp');

  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');

  const buildMessage = (video: string) =>
    [
      `Hi ${brand} - I'd like a moving quote.`,
      '',
      `Name: ${name.trim() || '-'}`,
      `Phone: ${phone.trim() || '-'}`,
      `Email: ${email.trim() || '-'}`,
      '',
      `Pickup: ${pickup.trim() || '-'}`,
      `Drop-off: ${dropoff.trim() || '-'}`,
      `Third address: ${third.trim() || 'none'}`,
      `Date and time: ${moveDate.trim() || '-'}`,
      `Bedrooms: ${bedrooms}`,
      `Floors / elevator: ${floors.trim() || '-'}`,
      `Video: ${video || (videoFile ? 'attached' : 'not needed')}`,
    ].join('\n');

  const appHref = (target: Via, text: string) => {
    if (target === 'telegram') return contact.telegramPrefill(text);
    if (target === 'whatsapp') return contact.whatsappPrefill(text);
    return contact.smsPrefill(text);
  };

  const pickVideo = (file: File | null) => {
    setError(null);
    if (!file) {
      setVideoFile(null);
      setVideoUrl('');
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError('That video is over 50 MB. Send me a link instead and I will watch it.');
      setVideoFile(null);
      return;
    }
    setVideoFile(file);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Add your name so I know who I am talking to.');
      return;
    }
    if (!phone.trim() && !email.trim()) {
      setError('Add a phone number or email so I can reach you.');
      return;
    }
    if (!pickup.trim() || !dropoff.trim()) {
      setError('Add both addresses so I can price the move.');
      return;
    }
    if (!moveDate.trim()) {
      setError('Add the date and time of the move.');
      return;
    }
    if (email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError('That email address does not look right.');
      return;
    }

    // Open the chosen app in the same gesture so mobile browsers allow it.
    const popup = window.open('', '_blank');
    if (popup) {
      popup.document.title = 'Opening your app';
      popup.document.body.innerHTML =
        '<p style="font:14px system-ui;padding:24px">Opening your app with the move details...</p>';
    }

    setSending(true);
    try {
      let uploaded = '';
      if (videoFile) {
        setUploading(true);
        try {
          uploaded = await uploadVideo(videoFile);
          setVideoUrl(uploaded);
        } catch {
          uploaded = '';
        }
        setUploading(false);
      }

      const text = buildMessage(uploaded);
      setMessage(text);

      const target = appHref(via, text);
      if (popup) popup.location.href = target;
      else window.open(target, '_blank');

      try {
        await apiSend<Lead>('/api/leads', 'POST', {
          kind: 'quote',
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          from_area: pickup.trim(),
          to_area: dropoff.trim(),
          move_date: moveDate.trim(),
          move_size: bedrooms,
          details: [
            third.trim() ? `Third address: ${third.trim()}` : null,
            floors.trim() ? `Floors / elevator: ${floors.trim()}` : null,
            uploaded ? `Video: ${uploaded}` : null,
          ]
            .filter(Boolean)
            .join(' | ') || null,
          extras: [],
        });
      } catch {
        // Static hosting sends the request directly through the selected messaging app.
      }
      setSent(true);
    } catch (err) {
      if (popup) popup.close();
      setUploading(false);
      setError(err instanceof Error ? err.message : 'Could not send those details');
    } finally {
      setSending(false);
    }
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const fieldClass =
    'w-full rounded-md border border-ink-900/15 bg-white px-4 py-3 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-ink-900 focus:ring-2 focus:ring-signal/60';

  const viaOptions: { key: Via; label: string; icon: typeof Send }[] = [
    { key: 'telegram', label: 'Telegram', icon: TelegramIcon },
    { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
    { key: 'imessage', label: 'iMessage', icon: Smartphone },
  ];

  return (
    <section id="contact" className="bg-bone-100 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ y: 16 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.45 }}
          className="rounded-xl border border-ink-900/10 bg-white p-6 sm:p-9"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-flame">Move details</p>
          <h2 className="display mt-3 text-[clamp(2rem,5.4vw,3rem)] text-ink-950">
            Send me the move details.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-600">
            Fill in what you know and pick how you want it delivered. Your details open straight in the app
            you choose with everything already written out.
          </p>
          <p className="mt-4 rounded-md border border-ink-900/10 bg-bone-50 px-4 py-3 text-xs leading-relaxed text-ink-600">
            {urgency}
          </p>

          <form onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">Name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jamie Rivera"
                className={`mt-2 ${fieldClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">Phone</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Your number"
                className={`mt-2 ${fieldClass}`}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">Email</span>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className={`mt-2 ${fieldClass}`}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">Pickup address</span>
              <input
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="85 Kent Ave, Brooklyn, NY 11249"
                className={`mt-2 ${fieldClass}`}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">
                Drop-off address
              </span>
              <input
                value={dropoff}
                onChange={(e) => setDropoff(e.target.value)}
                placeholder="340 E 76th St, New York, NY 10021"
                className={`mt-2 ${fieldClass}`}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">
                Third address <span className="normal-case text-ink-400">(optional)</span>
              </span>
              <input
                value={third}
                onChange={(e) => setThird(e.target.value)}
                placeholder="Storage unit or second drop-off"
                className={`mt-2 ${fieldClass}`}
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">Date and time</span>
              <input
                value={moveDate}
                onChange={(e) => setMoveDate(e.target.value)}
                placeholder="Aug 14, 9am - 1pm"
                className={`mt-2 ${fieldClass}`}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">Bedrooms</span>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className={`mt-2 ${fieldClass}`}
              >
                {['Studio', '1 Bedroom', '2 Bedrooms', '3 Bedrooms', '4+ Bedrooms', 'Office'].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">
                Floors or elevator
              </span>
              <input
                value={floors}
                onChange={(e) => setFloors(e.target.value)}
                placeholder="3rd floor walk-up, or elevator reserved for move day"
                className={`mt-2 ${fieldClass}`}
              />
            </label>

            <div className="sm:col-span-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">
                Brief video <span className="normal-case text-ink-400">(optional)</span>
              </span>
              <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-ink-900/25 bg-bone-50 px-4 py-3 transition hover:border-ink-900/50">
                <Paperclip className="h-4 w-4 shrink-0 text-ink-400" />
                <span className="min-w-0 flex-1 truncate text-sm text-ink-600">
                  {videoFile ? videoFile.name : 'Attach a short video of the space'}
                  {videoFile && (
                    <span className="ml-2 text-xs text-ink-400">
                      {(videoFile.size / 1024 / 1024).toFixed(1)} MB
                    </span>
                  )}
                </span>
                {videoFile ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      pickVideo(null);
                    }}
                    aria-label="Remove video"
                    className="shrink-0 rounded-md p-1 text-ink-400 transition hover:text-flame"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <span className="shrink-0 text-xs font-bold uppercase tracking-[0.12em] text-ink-900">
                    Choose file
                  </span>
                )}
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => pickVideo(e.target.files ? e.target.files[0] : null)}
                />
              </label>
              {uploading && (
                <p className="mt-2 flex items-center gap-2 text-xs text-ink-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading your video...
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">
                Send my details with
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {viaOptions.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setVia(option.key)}
                    aria-pressed={via === option.key}
                    className={`flex items-center justify-center gap-2 rounded-md border px-3 py-3 text-xs font-bold uppercase tracking-[0.1em] transition ${
                      via === option.key
                        ? 'border-signal bg-signal text-ink-950'
                        : 'border-ink-900/15 bg-white text-ink-600 hover:border-ink-900/35'
                    }`}
                  >
                    <option.icon className="h-4 w-4" />
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="sm:col-span-2 rounded-md border border-flame/40 bg-flame/10 px-4 py-3 text-sm text-ink-900">
                {error}
              </p>
            )}

            {sent && (
              <div className="sm:col-span-2 rounded-md border border-mint/40 bg-mint/10 px-4 py-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <Check className="h-4 w-4 text-mint" /> Details received. Here is your message.
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">
                  Your app should have opened with everything written out. If it did not, use the button
                  below or copy the text and send it yourself.
                </p>
                <textarea
                  readOnly
                  value={message}
                  rows={8}
                  className="mt-3 w-full resize-y rounded-md border border-ink-900/10 bg-white px-3 py-2 text-xs leading-relaxed text-ink-700"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={appHref(via, message)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-ink-950 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-bone-50 transition hover:bg-ink-800"
                  >
                    Open {viaOptions.find((o) => o.key === via)?.label}
                  </a>
                  <button
                    type="button"
                    onClick={copyMessage}
                    className="inline-flex items-center gap-2 rounded-md border border-ink-900/15 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-ink-700 transition hover:border-ink-900/40"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy details'}
                  </button>
                </div>
              </div>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-signal px-6 py-4 text-sm font-bold uppercase tracking-[0.14em] text-ink-950 transition hover:bg-ink-950 hover:text-bone-50 disabled:opacity-70 sm:w-auto"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Send my details
              </button>
            </div>
          </form>

          <div className="mt-9 border-t border-ink-900/10 pt-6">
            <p className="rounded-md border border-flame/30 bg-flame/5 px-4 py-4 text-sm leading-relaxed text-ink-700">
              <span className="font-bold">Heads up on extra charges:</span> the price goes up if you need moving
              blankets, boxes, or anything fragile or bulky that has to be wrapped. Assembling and
              disassembling furniture is priced separately too. Tell me what needs boxing up, wrapping or
              taking apart so there are no surprise fees on the invoice.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
