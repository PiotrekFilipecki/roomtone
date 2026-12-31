import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import type { AddressInfo } from 'node:net';
import { McpToolSource } from '@tensorpass/aiconnect';
import { createRoomtoneServer } from '../server/http.ts';
import { demoDays } from '../src/catalog.ts';

let server: Awaited<ReturnType<typeof createRoomtoneServer>>;
let url: URL;
let tools: McpToolSource;

before(async () => {
  server = await createRoomtoneServer();
  // Use an OS-assigned port to avoid collisions between test runs.
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  url = new URL('/api/mcp', `http://127.0.0.1:${(server.address() as AddressInfo).port}`);
  tools = new McpToolSource(url, 'Roomtone tests');
});

after(async () => {
  tools?.authorizationChanged();
  if (server?.listening) await new Promise<void>(resolve => server.close(() => resolve()));
});

async function call(name: string, args: Record<string, unknown>) {
  const answer = await tools.callTool(name, args);
  assert.equal(typeof answer, 'string');
  return JSON.parse(String(answer));
}

test('TensorPass discovers exactly the three public catalog tools', async () => {
  const definitions = await tools.listTools();
  assert.deepEqual(definitions.map(tool => tool.name).sort(), [
    'get_demo_booking_status', 'get_studio_availability', 'search_studios'
  ]);
  assert.ok(definitions.every(tool => tool.annotations?.readOnlyHint === true));
});

test('catalog search and availability agree on the studio ID', async () => {
  const search = await call('search_studios', { session: 'Vocals', maxRate: 120 });
  assert.deepEqual(search.studios.map((studio: { id: string }) => studio.id), ['close-mic']);

  const date = demoDays()[0];
  const schedule = await call('get_studio_availability', { studioId: 'close-mic', date });
  assert.equal(schedule.timeZone, 'Europe/Warsaw');
  assert.equal(schedule.slots[0].date, date);
  assert.ok(schedule.slots[0].oneHourStarts.includes('15:00'));
});

test('booking lookup returns only the named public fixture', async () => {
  assert.deepEqual(await call('get_demo_booking_status', { reference: 'rt-2048' }), {
    reference: 'RT-2048', studio: 'Close Mic', status: 'confirmed', session: 'Vocals', demo: true
  });
  assert.match(String(await tools.callTool('get_demo_booking_status', { reference: 'RT-2049' })), /^Tool error: No matching demo booking/);
});

test('availability reports dates outside the demo and rejects malformed dates', async () => {
  const outOfRange = await call('get_studio_availability', { studioId: 'close-mic', date: '1900-01-01' });
  assert.deepEqual(outOfRange.slots, []);
  assert.deepEqual(outOfRange.availableDemoDates, demoDays());
  assert.match(String(await tools.callTool('get_studio_availability', { studioId: 'close-mic', date: 'tomorrow' })), /^Tool error:.*date/is);
});

test('MCP rejects a cross-origin browser request', async () => {
  const response = await fetch(url, { method: 'POST', headers: { origin: 'https://other.example' } });
  assert.equal(response.status, 403);
  await response.text();
});
