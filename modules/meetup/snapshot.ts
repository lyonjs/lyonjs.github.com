import type { Event } from '../event/types';
import snapshot from '../../data/meetup-snapshot.json';

type MeetupSnapshot = {
  updatedAt: string | null;
  pastEvents: Array<Event>;
};

// Raw Meetup payload: shape matches what the API returns, not exactly the `Event` type.
const meetupSnapshot = snapshot as unknown as MeetupSnapshot;

const describe = (error: unknown): string => (error instanceof Error ? error.message.split('\n')[0] : String(error));

/**
 * Past events from `data/meetup-snapshot.json`, newest first.
 * Used when the Meetup API cannot be reached (it answers 403 to CI and Vercel builds since late November 2026).
 * Refresh it with `pnpm meetup:snapshot` from a machine where the API answers.
 */
export const pastEventsFromSnapshot = (error: unknown): Array<Event> => {
  if (!meetupSnapshot.pastEvents.length) {
    throw new Error(
      `Meetup API unreachable (${describe(error)}) and data/meetup-snapshot.json is empty. Run \`pnpm meetup:snapshot\` to fill it.`,
      { cause: error },
    );
  }
  console.warn(
    `[meetup] API unreachable (${describe(error)}), using data/meetup-snapshot.json from ${meetupSnapshot.updatedAt}`,
  );
  return meetupSnapshot.pastEvents;
};

export const warnNoUpcomingEvents = (error: unknown): Array<Event> => {
  console.warn(`[meetup] API unreachable (${describe(error)}), showing no upcoming event`);
  return [];
};
