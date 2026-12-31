import { lazy, Suspense, useRef, useState } from 'react';
import { demoDays, roomAvailability, searchStudios, sessionTypes } from './catalog.ts';
import type { SessionType, Studio } from './catalog.ts';
import styles from './App.module.scss';

const StudioChat = lazy(() => import('./StudioChat.tsx'));
const repository = 'https://github.com/PiotrekFilipecki/roomtone';
const source = `${repository}/blob/demo-tensorpass`;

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
      <a className={styles.skipLink} href="#main">Skip to the demo</a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a className={styles.wordmark} href="/">
            <span className={styles.brandSignal} aria-hidden="true"><i /><i /><i /></span>
            Roomtone
          </a>
          <nav aria-label="Main navigation">
            <a href="#ask">Live demo</a>
            <a href="#studios">Studio data</a>
            <a href={repository}>Code <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={styles.main}>
        <div className={styles.masthead}>
          <div>
            <p className={styles.eyebrow}>TensorPass + Node.js MCP</p>
            <h1>Test the studio chat.</h1>
            <p className={styles.lead}>Send a sample question and see what the chat retrieves from Roomtone’s studio data.</p>
          </div>
          <aside className={styles.connection} aria-label="Demo source code">
            <a href={`${source}/src/StudioChat.tsx`}>
              <span>React</span>
              <strong>TensorPass chat</strong>
              <span className={styles.sourceArrow} aria-hidden="true">↗</span>
            </a>
            <a href={`${source}/server/mcp.ts`}>
              <span>Node.js</span>
              <strong>MCP server</strong>
              <span className={styles.sourceArrow} aria-hidden="true">↗</span>
            </a>
          </aside>
        </div>
        <section id="ask" className={styles.demo} aria-label="Live TensorPass demo">
          <Suspense fallback={<p role="status" className={styles.chatLoading}>Loading live chat…</p>}>
            <StudioChat />
          </Suspense>
        </section>
        <section id="studios" aria-labelledby="studios-title" className={styles.catalog}>
          <div className={styles.catalogIntro}>
            <h2 id="studios-title">Studio data</h2>
            <p>These are the fictional Kraków studio records the chat can read through MCP.</p>
          </div>
          <div>
            <div className={styles.filters}>
              <label>
                <span>Search studios</span>
                <input ref={searchField} type="search" value={query} maxLength={80} onChange={event => setQuery(event.target.value)} placeholder="Name, area or gear" />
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
            <p className={styles.resultCount} role="status">{matches.length} {matches.length === 1 ? 'studio' : 'studios'}</p>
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
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <p>Roomtone · Portfolio demo by Piotr Filipecki</p>
        <a href="https://tensorpass.app/developers">Chat powered by TensorPass</a>
      </footer>
    </>
  );
}
