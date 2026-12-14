import { useMemo } from 'react';
import { PageLoader, ErrorBanner } from '../components/Status';
import { useSite } from '../lib/useSite';
import { contactFrom } from '../lib/contact';
import { settingValue } from '../lib/rates';
import Nav from '../components/Nav';
import Hero from '../components/Hero';
import ProofStrip from '../components/ProofStrip';
import StatsBand from '../components/StatsBand';
import RateTable from '../components/RateTable';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import MobileCtaBar from '../components/MobileCtaBar';

export default function Landing() {
  const { data, loading, error, reload } = useSite();
  const contact = useMemo(() => contactFrom(data), [data]);
  const brand = settingValue(data, 'brand_name', 'Markys Moving NYC');
  const bigNameNote = settingValue(data, 'big_name_note');
  const proof = settingValue(data, 'proof_rating', '4.9/5 from 120+ NYC moves');
  const urgency = settingValue(
    data,
    'urgency_note',
    'Good movers book 2-3 weeks out. Get your number now and pick a date you like.',
  );

  if (loading) return <PageLoader label="Loading rate card" />;

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-ink-950 px-4 text-bone-50">
        <h1 className="display text-3xl">Could not load the site</h1>
        <div className="w-full max-w-md">
          <ErrorBanner message={error || 'Unknown error'} onRetry={reload} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bone-50">
      <Nav brand={brand} contact={contact} />
      <main>
        <Hero site={data} contact={contact} />
        <ProofStrip testimonials={data.testimonials} proof={proof} />
        <StatsBand stats={data.stats} />
        <RateTable bands={data.bands} bigNameNote={bigNameNote} />
        <Contact contact={contact} brand={brand} urgency={urgency} />
      </main>
      <Footer contact={contact} brand={brand} />

      <div className="h-16 sm:hidden" />

      <MobileCtaBar contact={contact} />
    </div>
  );
}
