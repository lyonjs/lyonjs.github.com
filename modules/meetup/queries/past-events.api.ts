import { cache } from 'react';
import { Event } from '../../event/types';
import { gql } from 'graphql-request';
import { client, Edges, LYONJS_MEETUP_ID } from '../api';
import { pastEventsFromSnapshot } from '../snapshot';

type ResponseType = {
  group: {
    events: Edges<Event>;
  };
};

const query = gql`
  query meetupEvents($id: ID!) {
    group(id: $id) {
      events(first: 1000, status: PAST, sort: ASC) {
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

export const fetchPastEvents = cache(async (): Promise<Array<Event>> => {
  try {
    const meetupEventsResponse = await client.request<ResponseType>(query, { id: LYONJS_MEETUP_ID });
    return meetupEventsResponse?.group?.events?.edges.map((it) => it.node).toReversed() || [];
  } catch (error) {
    return pastEventsFromSnapshot(error);
  }
});
