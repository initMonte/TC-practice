import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client';

import { ErrorLink } from '@apollo/client/link/error';
import { CombinedGraphQLErrors, CombinedProtocolErrors } from '@apollo/client/errors';
import { SetContextLink } from '@apollo/client/link/context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { APOLLO_SERVER_URL } from '@env';
import { CONTEXT_KEY_TOKEN } from '../consts/contextKeys';

const authLink = new SetContextLink(async ({ headers }) => {
    const token = await AsyncStorage.getItem(CONTEXT_KEY_TOKEN);
  
    return {
      headers: {
        ...headers,
        authorization: token ? `Bearer ${token}` : "",
      },
    };
  });

const errorLink = new ErrorLink(({ error }) => {
  if (CombinedGraphQLErrors.is(error)) {
    for (const err of error.errors) {
      console.warn(`[GraphQL] ${err.message}`);
    }
  } else if (CombinedProtocolErrors.is(error)) {
    for (const err of error.errors) {
      console.warn(`[Protocol] ${err.message}`);
    }
  } else {
    console.error(`[Network] ${error}`);
  }
});

// Use environment variable if available and valid, otherwise fallback to default
const graphQLUri = APOLLO_SERVER_URL || 'http://10.0.2.2:4000/graphql';
const httpLink = new HttpLink({ uri: graphQLUri });

const link = ApolloLink.from([authLink, errorLink, httpLink]);

export const apolloClient = new ApolloClient({
  link,
  cache: new InMemoryCache(),
});
