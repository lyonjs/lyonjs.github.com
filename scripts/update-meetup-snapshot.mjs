// Refreshes data/meetup-snapshot.json, the fallback used by the build when the Meetup API is unreachable.
// Usage: pnpm meetup:snapshot (from a machine where https://www.meetup.com/gql2 answers)
import { writeFile } from 'node:fs/promises';

const LYONJS_MEETUP_ID = '18305583';
const SNAPSHOT_PATH = new URL('../data/meetup-snapshot.json', import.meta.url);

const query = `
  query meetupEvents($id: ID!) {
    group(id: $id) {
      events(first: 1000, status: PAST, sort: DESC) {
        edges {
          node {
            id
            title
            description
            eventUrl
            dateTime
            featuredEventPhoto {
              highResUrl
            }
            venues {
              name
              address
              postalCode
              country
            }
            rsvps {
              yesCount
            }
          }
        }
      }
    }
  }
`;

const response = await fetch('https://www.meetup.com/gql2', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ query, variables: { id: LYONJS_MEETUP_ID } }),
});

if (!response.ok) {
  console.error(`Meetup API answered ${response.status} ${response.statusText}`);
  process.exit(1);
}

const { data, errors } = await response.json();
if (errors?.length || !data?.group) {
  console.error('Meetup API returned errors', errors);
  process.exit(1);
}

const pastEvents = data.group.events.edges.map(({ node }) => Object.assign(node, { group: { id: LYONJS_MEETUP_ID } }));
const snapshot = { updatedAt: new Date().toISOString(), pastEvents };

await writeFile(SNAPSHOT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`Wrote ${pastEvents.length} past events to data/meetup-snapshot.json`);
