import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs } from '../graphql/typdefs.graphql';
import { resolvers } from './resolvers/index';
import { verifyToken } from './helper/auth';
import { connectDatabase, disconnectDatabase } from './database';
import { ENV } from './consts';
export interface MyContext {
  user?: any;
}

const startServer = async () => {
  try {
    await connectDatabase();

    const server = new ApolloServer<MyContext>({
      typeDefs,
      resolvers,
      formatError: (error) => {
        console.error('GraphQL Error:', error);
        return {
          message: error.message,
          code: error.extensions?.code || 'INTERNAL_SERVER_ERROR',
          path: error.path,
        };
      },
    });

    // Passing an ApolloServer instance to the `startStandaloneServer` function:
    //  1. creates an Express app
    //  2. installs your ApolloServer instance as middleware
    //  3. prepares your app to handle incoming requests
    const port = parseInt(ENV.PORT, 10);
    const { url } = await startStandaloneServer(server, {
      listen: { port },
      context: async ({ req }) => {
        const token = req.headers.authorization || '';
        let user = null;
        
        if (token) {
          try {
            user = await verifyToken(token.replace('Bearer ', ''));
            console.log('Decoded user from token:', user || 'Unknown');
          } catch (error) {
            console.warn('Token verification failed:', error);
            // Continue without user - some queries/mutations might not require auth
          }
        }
        
        return { user };
      },
    });

    console.log(`🚀  Server ready at: ${url}`);
    console.log(`📊  GraphQL endpoint: ${url}graphql`);
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await disconnectDatabase();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT signal received: closing HTTP server');
  await disconnectDatabase();
  process.exit(0);
});

// Start the server
startServer();
