import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  Download,
  Inbox,
  Loader2,
  LogOut,
  RefreshCw,
  Save,
  Trash2,
  Phone,
  Mail,
  ArrowLeft,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import supabase from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { apiGet, apiSend } from '../lib/api';
import OwnerLogin from '../components/OwnerLogin';
import type { Lead, Setting } from '../lib/types';
import { money, prettyDate } from '../lib/format';
import { useSite } from '../lib/useSite';

const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];

function linkify(text: string) {
  return text.split(/(https?:\/\/[^\s|]+)/g).map((part, i) =>
    part.startsWith('http') ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noreferrer"
        className="break-all text-mint underline underline-offset-4"
      >
        {part}
      </a>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

const STATUS_STYLES: Record<string, string> = {
  new: 'bg-signal text-ink-950',
  contacted: 'bg-signal/20 text-signal border border-signal/40',
  quoted: 'bg-mint/20 text-mint border border-mint/40',
  won: 'bg-mint text-ink-950',
  lost: 'bg-white/10 text-ink-400 border border-white/15',
};

export default function Owner() {
  const { user, session, loading: authLoading } = useAuth();
  const { data: site, reload: reloadSite } = useSite();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsError, setLeadsError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');

  const [editable, setEditable] = useState<Setting[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const token = session?.access_token;

  const loadLeads = useCallback(async () => {
    if (!token) return;
    setLeadsLoading(true);
    setLeadsError(null);
    try {
      const data = await apiGet<Lead[]>('/api/leads', token);
      setLeads(data);
    } catch (err) {
      setLeadsError(err instanceof Error ? err.message : 'Could not load leads');
    } finally {
      setLeadsLoading(false);
    }
  }, [token]);

  const loadSettings = useCallback(async () => {
    try {
      const data = await apiGet<Setting[]>('/api/settings');
      setEditable(data);
      const map: Record<string, string> = {};
      data.forEach((s) => {
        map[s.key] = s.value;
      });
      setDraft(map);
    } catch {
      setEditable([]);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    loadLeads();
    loadSettings();
  }, [token, loadLeads, loadSettings]);

  const updateLead = async (id: number, patch: Partial<Lead>) => {
    try {
      await apiSend<Lead>('/api/leads', 'PUT', { id, ...patch }, token);
      await loadLeads();
    } catch (err) {
      setLeadsError(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const removeLead = async (id: number) => {
    try {
      await apiSend<unknown>('/api/leads', 'DELETE', { id }, token);
      await loadLeads();
    } catch (err) {
      setLeadsError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      await apiSend<Setting[]>('/api/settings', 'PUT', { values: draft }, token);
      setSavedMsg('Contact details updated on the site.');
      await reloadSite();
      await loadSettings();
    } catch (err) {
      setSavedMsg(err instanceof Error ? err.message : 'Could not save settings');
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    const header = [
      'created',
      'kind',
      'name',
      'phone',
      'email',
      'from',
      'to',
      'size',
      'estimate_low',
      'estimate_high',
      'status',
      'notes',
    ];
    const rows = leads.map((l) =>
      [
        l.created_at,
        l.kind,
        l.name,
        l.phone || '',
        l.email || '',
        l.from_area || '',
        l.to_area || '',
        l.move_size || '',
        l.estimate_low ?? '',
        l.estimate_high ?? '',
        l.status,
        (l.notes || '').replace(/\s+/g, ' '),
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(','),
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `haulrate-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = useMemo(
    () => (filter === 'all' ? leads : leads.filter((l) => l.status === filter)),
    [leads, filter],
  );

  const pipeline = useMemo(
    () =>
      leads
        .filter((l) => l.status === 'new' || l.status === 'contacted' || l.status === 'quoted')
        .reduce((sum, l) => sum + ((l.estimate_low || 0) + (l.estimate_high || 0)) / 2, 0),
    [leads],
  );

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 text-signal">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4 py-16">
        <OwnerLogin showBackLink />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-950 px-4 py-8 text-bone-50 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-signal">Move dashboard</p>
            <h1 className="display mt-2 text-3xl sm:text-4xl">Leads &amp; pipeline</h1>
            <p className="mt-2 text-xs text-ink-400">Signed in as {user.email}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-md border border-white/15 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition hover:border-signal hover:text-signal"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> View site
            </Link>
            <button
              type="button"
              onClick={() => loadLeads()}
              className="inline-flex items-center gap-2 rounded-md border border-white/15 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition hover:border-signal hover:text-signal"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${leadsLoading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-md border border-white/15 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition hover:border-signal hover:text-signal"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
            <button
              type="button"
              onClick={() => supabase?.auth.signOut()}
              className="inline-flex items-center gap-2 rounded-md bg-flame px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink-950 transition hover:bg-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total leads', value: String(leads.length) },
            { label: 'New requests', value: String(leads.filter((l) => l.status === 'new').length) },
            { label: 'Booked moves', value: String(leads.filter((l) => l.status === 'won').length) },
            { label: 'Open pipeline', value: money(Math.round(pipeline)) },
          ].map((card) => (
            <div key={card.label} className="rounded-lg border border-white/12 bg-ink-900 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-400">{card.label}</p>
              <p className="display mt-2 text-3xl text-bone-50">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="display text-2xl">Requests</h2>
              <div className="flex flex-wrap gap-2">
                {['all', ...STATUSES].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setFilter(s)}
                    className={`rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] transition ${
                      filter === s
                        ? 'border-signal bg-signal text-ink-950'
                        : 'border-white/15 text-ink-400 hover:border-white/35 hover:text-bone-50'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {leadsError && (
              <p className="mt-4 rounded-md border border-flame/40 bg-flame/10 px-4 py-3 text-sm text-bone-50">
                {leadsError}
              </p>
            )}

            {leadsLoading && (
              <div className="mt-6 flex items-center gap-3 rounded-lg border border-white/12 bg-ink-900 px-5 py-8 text-sm text-ink-400">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading requests
              </div>
            )}

            {!leadsLoading && filtered.length === 0 && (
              <div className="mt-6 flex flex-col items-center gap-3 rounded-lg border border-dashed border-white/15 bg-ink-900/60 px-5 py-12 text-center">
                <Inbox className="h-6 w-6 text-ink-600" />
                <p className="text-sm text-ink-400">No requests here yet.</p>
              </div>
            )}

            <div className="mt-6 space-y-3">
              {filtered.map((lead) => (
                <article key={lead.id} className="rounded-lg border border-white/12 bg-ink-900 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-bone-50">{lead.name}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-400">
                        {lead.phone && (
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="h-3 w-3" /> {lead.phone}
                          </span>
                        )}
                        {lead.email && (
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="h-3 w-3" /> {lead.email}
                          </span>
                        )}
                        <span>{prettyDate(lead.created_at)}</span>
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                        STATUS_STYLES[lead.status] || STATUS_STYLES.new
                      }`}
                    >
                      {lead.status}
                    </span>
                  </div>

                  <p className="mt-3 text-xs uppercase tracking-[0.14em] text-ink-400">
                    {lead.kind === 'quote' ? 'Rate request' : 'Message'}
                    {lead.from_area ? ` · ${lead.from_area} → ${lead.to_area}` : ''}
                    {lead.move_size ? ` · ${lead.move_size}` : ''}
                    {lead.move_date ? ` · ${lead.move_date}` : ''}
                  </p>

                  {lead.estimate_low != null && lead.estimate_high != null && (
                    <p className="mt-2 display text-xl text-signal">
                      {money(lead.estimate_low)}&ndash;{money(lead.estimate_high)}
                    </p>
                  )}

                  {lead.details && (
                    <p className="mt-3 text-sm leading-relaxed text-ink-200">{linkify(lead.details)}</p>
                  )}

                  {Array.isArray(lead.extras) && lead.extras.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {lead.extras.map((x) => (
                        <span
                          key={x}
                          className="rounded-full border border-white/12 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-ink-400"
                        >
                          {x}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
                    <label className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">Status</span>
                      <select
                        value={lead.status}
                        onChange={(e) => updateLead(lead.id, { status: e.target.value })}
                        className="rounded-md border border-white/12 bg-ink-950 px-3 py-2 text-xs text-bone-50 outline-none focus:border-signal"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>

                    <input
                      defaultValue={lead.notes || ''}
                      onBlur={(e) => {
                        if (e.target.value !== (lead.notes || '')) updateLead(lead.id, { notes: e.target.value });
                      }}
                      placeholder="Add a note (e.g. called twice, carrier A booked)"
                      className="flex-1 rounded-md border border-white/12 bg-ink-950 px-3 py-2 text-xs text-bone-50 outline-none placeholder:text-ink-600 focus:border-signal"
                    />

                    <button
                      type="button"
                      onClick={() => removeLead(lead.id)}
                      aria-label="Delete lead"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/12 text-ink-400 transition hover:border-flame hover:text-flame"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <form
              onSubmit={saveSettings}
              className="rounded-lg border border-white/12 bg-ink-900 p-6"
            >
              <h2 className="display text-xl">Contact details</h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-400">
                These power every Telegram, WhatsApp and email button on the landing page.
              </p>

              <div className="mt-5 space-y-4">
                {editable.map((field) => (
                  <label key={field.key} className="block">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                      {field.label}
                    </span>
                    {field.field_type === 'textarea' ? (
                      <textarea
                        rows={3}
                        value={draft[field.key] ?? ''}
                        onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        className="mt-1.5 w-full resize-y rounded-md border border-white/12 bg-ink-950 px-3 py-2 text-sm text-bone-50 outline-none focus:border-signal"
                      />
                    ) : (
                      <input
                        value={draft[field.key] ?? ''}
                        onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        className="mt-1.5 w-full rounded-md border border-white/12 bg-ink-950 px-3 py-2 text-sm text-bone-50 outline-none focus:border-signal"
                      />
                    )}
                  </label>
                ))}
                {!editable.length && (
                  <p className="text-xs text-ink-400">Loading editable fields...</p>
                )}
              </div>

              {savedMsg && <p className="mt-4 text-xs text-mint">{savedMsg}</p>}

              <button
                type="submit"
                disabled={saving}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-signal px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-ink-950 transition hover:bg-white disabled:opacity-70"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save changes
              </button>
              <p className="mt-3 text-[11px] leading-relaxed text-ink-600">
                Current site brand: {site?.settings.find((s) => s.key === 'brand_name')?.value || 'Markys Moving NYC'}
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
