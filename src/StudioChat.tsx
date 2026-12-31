import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatInline, AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import { sampleBookingReference } from './catalog.ts';

const client = new AiConnect({
  siteKey: import.meta.env.VITE_TENSORPASS_SITE_KEY || undefined,
  signInCallback: '/callback.html'
});

const assistantInstructions = [
  'You are Roomtone, a guide to this fictional Kraków recording studio directory.',
  'Use the relevant catalog tool before stating studio rates, availability, or the status of the public sample booking.',
  'When you need a studio ID, look it up with search_studios first. Explain prices in PLN per hour and openings in Warsaw local time.',
  'Explain that dates, rates and bookings are fictional. You can look up the public reference RT-2048. Never ask for a real reference or personal details.',
  'You have no tools that reserve or change a booking. Keep answers brief and answer in the visitor’s language.'
].join(' ');

export default function StudioChat() {
  return (
    <AiConnectProvider client={client} locale="en">
      <AiChatInline
        mcp="/api/mcp"
        title="Studio assistant"
        intro="What are you recording?"
        placeholder="Ask about a studio"
        system={assistantInstructions}
        toolImages={false}
        attachments={{ images: false, files: false, voice: false }}
        suggestions={[
          `Check demo booking ${sampleBookingReference}`,
          'Find a vocal booth under 150 PLN per hour',
          'When is Brick Room available?'
        ]}
        toolLabels={{
          search_studios: 'Searching studios',
          get_studio_availability: 'Checking opening times',
          get_demo_booking_status: 'Looking up demo booking'
        }}
      />
    </AiConnectProvider>
  );
}
