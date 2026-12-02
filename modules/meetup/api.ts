import { GraphQLClient } from 'graphql-request';
export const client = new GraphQLClient('https://api.meetup.com/gql-ext', { fetch });
export const LYONJS_MEETUP_ID = 18305583;

export type Edges<T> = {
  edges: Array<{
    node: T;
  }>;
};
