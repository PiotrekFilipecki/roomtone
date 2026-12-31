import { useRef, useState } from 'react';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatInline, AiConnectProvider } from '@tensorpass/aiconnect-react';
import type { AiModuleHandle, ChatTurn } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import { demoBooking, demoDays, roomAvailability, searchStudios } from './catalog.ts';
import styles from './StudioChat.module.scss';

const siteKey = import.meta.env.VITE_TENSORPASS_SITE_KEY || undefined;
const client = new AiConnect({ siteKey, signInCallback: '/callback.html' });

const assistantInstructions = [
  'You are Roomtone, a guide to this fictional Kraków recording studio directory.',
  'Use the relevant catalog tool before stating studio rates, availability, or the status of the public sample booking.',
  'When you need a studio ID, look it up with search_studios first. Explain prices in PLN per hour and openings in Warsaw local time.',
  'Explain that dates, rates and bookings are fictional. You can look up the public reference RT-2048. Never ask for a real reference or personal details.',
  'When looking up the demo booking, pass exactly {"reference":"RT-2048"} to get_demo_booking_status with no punctuation or suffix.',
  'You have no tools that reserve or change a booking. Keep answers brief and answer in the visitor’s language.'
].join(' ');

const examples = {
  get_demo_booking_status: {
    label: 'Booking status',
    question: `Check demo booking ${demoBooking.reference}`
  },
  search_studios: {
    label: 'Studio search',
    question: 'Find a vocal booth for up to 120 PLN per hour.'
  },
  get_studio_availability: {
    label: 'Availability',
    question: 'What is the next available one-hour slot at Brick Room?'
  }
};

type ToolName = keyof typeof examples;

const toolLabels = Object.fromEntries(Object.entries(examples).map(([tool, { label }]) => [tool, `MCP · ${label}`]));

function catalogPreview(tool: ToolName) {
  if (tool === 'get_demo_booking_status') {
    return {
      title: demoBooking.reference,
      fields: { Status: demoBooking.status, Studio: demoBooking.studio, Session: demoBooking.session }
    };
  }

  if (tool === 'search_studios') {
    const [studio] = searchStudios({ session: 'Vocals', maxRate: 120 });
    if (!studio) return { title: 'No matching studio', fields: {} };
    return {
      title: studio.name,
      fields: { Area: studio.district, Rate: `${studio.rate} PLN/hr`, Gear: studio.gear }
    };
  }

  const [studio] = searchStudios({ query: 'Brick Room' });
  if (!studio) return { title: 'Studio unavailable', fields: {} };
  const [day] = demoDays();
  return {
    title: studio.name,
    fields: { Date: day, Openings: roomAvailability(studio, day).join(', '), 'Time zone': 'Europe/Warsaw' }
  };
}

function renderMcpResults(turn: ChatTurn) {
  const responses = turn.tools.flatMap(({ call, result, visible }) => {
    if (!result || visible === false || !Object.hasOwn(examples, call.name)) return [];

    try {
      const data: unknown = JSON.parse(result);
      return [{ id: call.id, tool: call.name, json: JSON.stringify(data, null, 2) }];
    } catch (error) {
      // The SDK shows failed or interrupted calls in its own activity rows.
      if (error instanceof SyntaxError) return [];
      throw error;
    }
  });

  if (!responses.length) return null;

  return (
    <details className={styles.trace}>
      <summary>View MCP {responses.length === 1 ? 'response' : 'responses'}</summary>
      {responses.map(({ id, tool, json }) => (
        <div key={id} className={styles.traceBody}>
          <code>{tool}</code>
          <pre>{json}</pre>
        </div>
      ))}
    </details>
  );
}

export default function StudioChat() {
  const [selected, setSelected] = useState<ToolName>('get_demo_booking_status');
  const chat = useRef<AiModuleHandle>(null);
  const chatPanel = useRef<HTMLElement>(null);
  const example = examples[selected];
  const preview = catalogPreview(selected);

  function sendExample() {
    chat.current?.ask(example.question);
    chatPanel.current?.scrollIntoView({ block: 'nearest' });
  }

  return (
    <div className={styles.workspace}>
      <div className={styles.deck}>
        <fieldset className={styles.examples}>
          <legend>Choose an example</legend>
          <div className={styles.options}>
            {(Object.keys(examples) as ToolName[]).map(tool => (
              <label key={tool}>
                <input type="radio" name="sample-question" checked={tool === selected} onChange={() => setSelected(tool)} />
                <span>{examples[tool].label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.question}>
          <p>{example.question}</p>
          <button type="button" onClick={sendExample}>
            Send to chat <span aria-hidden="true">↘</span>
          </button>
        </div>
        <section ref={chatPanel} aria-label="Chat and tool activity" className={styles.panel}>
          <p className={styles.access}>
            {siteKey
              ? 'Try a few questions free without signing in or installing AI Wallet.'
              : 'Connect an AI account to use the chat.'}
          </p>
          <AiConnectProvider client={client} locale="en">
            <AiChatInline
              ref={chat}
              mcp="/api/mcp"
              title="Roomtone chat"
              intro="Run the example above or ask your own question."
              placeholder="Ask a question"
              system={assistantInstructions}
              toolImages={false}
              attachments={{ images: false, files: false, voice: false }}
              toolLabels={toolLabels}
              renderToolResults={renderMcpResults}
              footer={<span className={styles.mode}>You can also use your own AI subscription through AI Wallet.</span>}
            />
          </AiConnectProvider>
        </section>
      </div>
      <aside className={styles.preview} aria-labelledby="sample-data-title">
        <h2 id="sample-data-title">Source record</h2>
        <p className={styles.tool}><code>{selected}</code></p>
        <div aria-live="polite" className={styles.record}>
          <p className={styles.recordTitle}>{preview.title}</p>
          <dl>
            {Object.entries(preview.fields).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className={styles.sourceNote}>Fictional data for the selected example. The actual MCP response appears below the answer.</p>
        <a href="#studios">Browse studio data <span aria-hidden="true">↓</span></a>
      </aside>
    </div>
  );
}
