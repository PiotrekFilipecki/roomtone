import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { demoDays, roomAvailability, sampleBookingReference, searchStudios, sessionTypes, studios, timeZone } from '../src/catalog.ts';

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const result = (value: object) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] });
const error = (text: string) => ({ isError: true, content: [{ type: 'text' as const, text }] });
const dateFormat = /^\d{4}-\d{2}-\d{2}$/;

export function createMcpServer() {
  const server = new McpServer({ name: 'roomtone', version: '0.1.0' });

  server.registerTool('search_studios', {
    title: 'Search studios',
    description: 'Search the fictional Kraków recording studio directory by room, area, gear, session type or maximum PLN hourly rate. Returns IDs for availability lookups.',
    inputSchema: {
      query: z.string().max(80).optional().describe('Up to 80 characters from the catalog search input.'),
      session: z.enum(sessionTypes).optional(),
      maxRate: z.number().int().nonnegative().optional()
    },
    annotations: readOnly
  }, async filters => {
    const rows = searchStudios(filters).map(({ id, name, district, rate, sessions, gear, description }) => ({
      id, name, district, hourlyRatePLN: rate, sessions, gear, description
    }));
    return result({ studios: rows });
  });

  server.registerTool('get_studio_availability', {
    title: 'Check studio availability',
    description: 'List sample one-hour openings in Europe/Warsaw for a studio ID from search_studios. Omit date for the seven upcoming demo dates.',
    inputSchema: {
      studioId: z.string().max(40).describe('Catalog ID, up to 40 characters.'),
      date: z.string().regex(dateFormat).optional().describe('Date in YYYY-MM-DD format.')
    },
    annotations: readOnly
  }, async ({ studioId, date }) => {
    const studio = studios.find(room => room.id === studioId);
    if (!studio) return error('Unknown studio ID. Use search_studios to find a catalog ID.');

    const days = demoDays();
    if (date && !days.includes(date)) {
      return result({ studioId, timeZone, slots: [], message: 'Date outside the sample schedule.', availableDemoDates: days });
    }

    const slots = (date ? [date] : days).map(day => ({ date: day, oneHourStarts: roomAvailability(studio, day) }));
    return result({ studioId, timeZone, slots });
  });

  server.registerTool('get_demo_booking_status', {
    title: 'Look up demo booking',
    description: 'Look up a sample booking. The public reference RT-2048 is the sole supported demo record. Never send real booking references.',
    inputSchema: {
      reference: z.string().trim().max(16).describe('Public demo code, up to 16 characters.')
    },
    annotations: readOnly
  }, async ({ reference }) => {
    if (reference.toUpperCase() !== sampleBookingReference) return error('No matching demo booking. Try RT-2048.');
    return result({ reference: sampleBookingReference, studio: 'Close Mic', status: 'confirmed', session: 'Vocals', demo: true });
  });

  return server;
}
