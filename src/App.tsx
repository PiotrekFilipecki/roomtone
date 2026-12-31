import { lazy, Suspense, useRef, useState } from 'react';
import { demoDays, roomAvailability, searchStudios, sessionTypes } from './catalog.ts';
import type { SessionType, Studio } from './catalog.ts';
import mixingConsole from './assets/mixing-console.webp';
import styles from './App.module.scss';

const StudioChat = lazy(() => import('./StudioChat.tsx'));

const dateLabel = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC'
});

function StudioRow({ studio, date }: { studio: Studio; date: string }) {
  return (
    <li>
      <details className={styles.studio}>
        <summary className={styles.studioSummary}>
          <div>
            <span className={styles.studioName}>{studio.name}</span>
            <span className={styles.location}>{studio.district} · {studio.sessions.join(' / ')}</span>
          </div>
          <span className={styles.rate}>{studio.rate} <small>PLN/hr</small></span>
          <span className={styles.disclosure} aria-hidden="true" />
        </summary>
        <div className={styles.studioDetail}>
          <p>{studio.description} <strong>{studio.gear}.</strong></p>
          <div className={styles.slots}>
            <p>{dateLabel.format(new Date(`${date}T00:00:00Z`))} · Warsaw time</p>
            <ul aria-label="Available start times">
              {roomAvailability(studio, date).map(time => <li key={time}>{time}</li>)}
            </ul>
          </div>
        </div>
      </details>
    </li>
  );
}

export function App() {
  const [query, setQuery] = useState('');
  const [session, setSession] = useState<SessionType | undefined>();
  const searchField = useRef<HTMLInputElement>(null);
  const matches = searchStudios({ query, session });
  const [firstDemoDay] = demoDays();

  function clearFilters() {
    setQuery('');
    setSession(undefined);
    searchField.current?.focus();
  }

  return (
    <>
      <a className={styles.skipLink} href="#main">Skip to the directory</a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a className={styles.wordmark} href="/">
            <span className={styles.brandSignal} aria-hidden="true"><i /><i /><i /><i /></span>
            Roomtone
          </a>
          <nav aria-label="Main navigation">
            <a href="#studios">Studios</a>
            <a className={styles.chatLink} href="#ask">Ask Roomtone <span aria-hidden="true">↘</span></a>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <div className={styles.cover}>
          <div className={styles.coverBody}>
            <p className={styles.eyebrow}>Kraków recording studios</p>
            <h1>Find your <em>room.</em></h1>
            <p>Compare rates, check studio gear and see sample session times.</p>
          </div>
          <img className={styles.coverImage} src={mixingConsole} alt="" width={1360} height={766} fetchPriority="high" />
        </div>
        <div className={styles.directory}>
          <section id="studios" aria-labelledby="studios-title" className={styles.catalog}>
            <div className={styles.sectionHeading}>
              <h2 id="studios-title">The rooms</h2>
              <p role="status">{matches.length} {matches.length === 1 ? 'studio' : 'studios'}</p>
            </div>
            <div className={styles.filters}>
              <label>
                <span>Search studios</span>
                <input ref={searchField} type="search" value={query} maxLength={80} onChange={event => setQuery(event.target.value)} placeholder="Room, district or gear" />
              </label>
              <label>
                <span>Session type</span>
                <select value={session ?? ''} onChange={event => {
                  setSession(sessionTypes.find(type => type === event.target.value));
                }}>
                  <option value="">All sessions</option>
                  {sessionTypes.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </label>
            </div>
            {matches.length ? (
              <ul className={styles.studioList}>
                {matches.map(studio => <StudioRow key={studio.id} studio={studio} date={firstDemoDay} />)}
              </ul>
            ) : (
              <div className={styles.empty}>
                <p>No studios match these filters.</p>
                <button type="button" onClick={clearFilters}>Clear filters</button>
              </div>
            )}
          </section>
          <section id="ask" className={styles.chat} aria-labelledby="chat-title">
            <div className={styles.chatHeading}>
              <h2 id="chat-title">Ask Roomtone</h2>
              <p>
                {import.meta.env.VITE_TENSORPASS_SITE_KEY
                  ? 'Try the chat for free without signing in or installing AI Wallet.'
                  : 'Connect an AI account to use the chat.'}
              </p>
            </div>
            <div className={styles.chatFrame}>
              <Suspense fallback={<p role="status" className={styles.chatLoading}>Loading studio chat…</p>}>
                <StudioChat />
              </Suspense>
            </div>
            <p className={styles.demoNote}>Studio listings and booking data are fictional.</p>
          </section>
        </div>
      </main>
      <footer className={styles.footer}>
        <p>Roomtone · Portfolio demo by Piotr Filipecki</p>
        <a href="https://tensorpass.app/developers">Chat powered by TensorPass</a>
      </footer>
    </>
  );
}
