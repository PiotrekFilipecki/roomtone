export const timeZone = 'Europe/Warsaw';
export const sampleBookingReference = 'RT-2048';
export const demoBooking = {
  reference: sampleBookingReference, studio: 'Close Mic', status: 'confirmed', session: 'Vocals', demo: true
};
export const sessionTypes = ['Vocals', 'Live band', 'Mixing', 'Podcast'] as const;
export type SessionType = typeof sessionTypes[number];

export interface Studio {
  id: string;
  name: string;
  district: string;
  rate: number;
  sessions: readonly SessionType[];
  gear: string;
  description: string;
  startTimes: readonly string[];
}

export const studios: readonly Studio[] = [
  {
    id: 'brick-room', name: 'Brick Room', district: 'Zabłocie', rate: 180,
    sessions: ['Vocals', 'Live band'], gear: 'Neve 1073 · live drum room',
    description: 'A tall brick live room with a separate vocal booth.',
    startTimes: ['10:00', '13:00', '17:00']
  },
  {
    id: 'close-mic', name: 'Close Mic', district: 'Kazimierz', rate: 110,
    sessions: ['Vocals', 'Podcast'], gear: 'Neumann U87 · two-person booth',
    description: 'A dry, quiet room for close vocals and spoken word.',
    startTimes: ['11:00', '15:00', '19:00']
  },
  {
    id: 'tape-yard', name: 'Tape Yard', district: 'Podgórze', rate: 220,
    sessions: ['Live band', 'Mixing'], gear: '24-track tape · analog console',
    description: 'A wide tracking room for drums, amps and full-band takes.',
    startTimes: ['10:00', '14:00', '18:00']
  },
  {
    id: 'night-bus', name: 'Night Bus', district: 'Nowa Huta', rate: 150,
    sessions: ['Vocals', 'Mixing'], gear: 'ATC monitors · treated vocal booth',
    description: 'A compact control room for vocal overdubs and late mixes.',
    startTimes: ['12:00', '16:00', '20:00']
  }
];

export function searchStudios(filters: { query?: string; session?: SessionType; maxRate?: number }) {
  const query = filters.query?.trim().toLocaleLowerCase('en');
  return studios.filter(studio => {
    const searchable = [studio.name, studio.district, studio.gear, ...studio.sessions].join(' ').toLocaleLowerCase('en');
    return (!query || searchable.includes(query))
      && (!filters.session || studio.sessions.includes(filters.session))
      && (filters.maxRate === undefined || studio.rate <= filters.maxRate);
  });
}

export function demoDays(now = new Date()) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone }).format(now);
  const midnight = new Date(`${today}T00:00:00Z`);
  // Seven future dates give the demo one full week of sample availability.
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(midnight);
    day.setUTCDate(midnight.getUTCDate() + index + 1);
    return day.toISOString().slice(0, 10);
  });
}

export function roomAvailability(studio: Studio, date: string) {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return studio.startTimes.filter((_, index) => weekday !== 0 || index > 0);
}
