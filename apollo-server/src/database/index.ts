import { getDatabaseFactory, DatabaseConfig } from './DatabaseFactory';

let databaseFactory = getDatabaseFactory();

/**
 * Initialize database connections
 * @param config Optional database configuration. If not provided, uses environment variables or defaults
 */
export const connectDatabase = async (config?: DatabaseConfig): Promise<void> => {
  try {
    if (config) {
      databaseFactory = getDatabaseFactory(config);
    }
    await databaseFactory.connectAll();
  } catch (error) {
    console.error('❌ Database connection error:', error);
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await databaseFactory.disconnectAll();
  } catch (error) {
    console.error('❌ Database disconnection error:', error);
    throw error;
  }
};

export { databaseFactory };
export type { DatabaseConfig } from './DatabaseFactory';

