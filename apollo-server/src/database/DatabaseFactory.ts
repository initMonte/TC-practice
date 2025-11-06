import { IDatabaseStrategy } from './strategies/IDatabaseStrategy';
import { MongoDBStrategy } from './strategies/MongoDBStrategy';
import { ENV } from '../consts';

export type DatabaseType = 'mongodb' | 'sql' | 'redis' | 'hybrid';

export interface DatabaseConfig {
  primary: DatabaseType;
  secondary?: DatabaseType[];
}

/**
 * Factory class to create and manage database strategies
 * Supports single or multiple database strategies (e.g., MongoDB + Redis)
 */
export class DatabaseFactory {
  private strategies: Map<string, IDatabaseStrategy> = new Map();
  private config: DatabaseConfig;

  constructor(config?: DatabaseConfig) {
    this.config = config || this.getDefaultConfig();
    this.initializeStrategies();
  }

  private getDefaultConfig(): DatabaseConfig {
    // Default to MongoDB if no config provided
    const dbType = (ENV.DB_TYPE).toLowerCase() as DatabaseType;
    return { primary: dbType };
  }

  private initializeStrategies(): void {
    // Initialize primary strategy
    this.addStrategy(this.config.primary);

    // Initialize secondary strategies if provided
    if (this.config.secondary) {
      this.config.secondary.forEach(dbType => {
        this.addStrategy(dbType);
      });
    }
  }

  private addStrategy(dbType: DatabaseType): void {
    switch (dbType) {
      case 'mongodb':
        if (!this.strategies.has('mongodb')) {
          this.strategies.set('mongodb', new MongoDBStrategy());
        }
        break;
      case 'sql':
        // TODO: Implement SQL strategy when needed
        console.warn('⚠️  SQL strategy not yet implemented');
        break;
      case 'redis':
        // TODO: Implement Redis strategy when needed
        console.warn('⚠️  Redis strategy not yet implemented');
        break;
      case 'hybrid':
        // Hybrid mode uses multiple strategies
        this.addStrategy('mongodb');
        // Add other strategies as needed
        break;
      default:
        throw new Error(`Unknown database type: ${dbType}`);
    }
  }

  /**
   * Get the primary database strategy
   */
  getPrimaryStrategy(): IDatabaseStrategy {
    const strategy = this.strategies.get(this.config.primary);
    if (!strategy) {
      throw new Error(`Primary database strategy '${this.config.primary}' not initialized`);
    }
    return strategy;
  }

  /**
   * Get a specific database strategy by type
   */
  getStrategy(dbType: DatabaseType): IDatabaseStrategy | undefined {
    return this.strategies.get(dbType);
  }

  /**
   * Get all initialized strategies
   */
  getAllStrategies(): IDatabaseStrategy[] {
    return Array.from(this.strategies.values());
  }

  /**
   * Connect all database strategies
   */
  async connectAll(): Promise<void> {
    const strategies = this.getAllStrategies();
    await Promise.all(strategies.map(strategy => strategy.connect()));
  }

  /**
   * Disconnect all database strategies
   */
  async disconnectAll(): Promise<void> {
    const strategies = this.getAllStrategies();
    await Promise.all(strategies.map(strategy => strategy.disconnect()));
  }

  /**
   * Get repositories from primary strategy
   */
  getRepositories() {
    const primaryStrategy = this.getPrimaryStrategy();
    return {
      bookRepository: primaryStrategy.getBookRepository(),
      userRepository: primaryStrategy.getUserRepository(),
    };
  }
}

// Singleton instance
let databaseFactoryInstance: DatabaseFactory | null = null;

export function getDatabaseFactory(config?: DatabaseConfig): DatabaseFactory {
  if (!databaseFactoryInstance) {
    databaseFactoryInstance = new DatabaseFactory(config);
  } else if (config) {
    // Allow reconfiguration if config is explicitly provided
    databaseFactoryInstance = new DatabaseFactory(config);
  }
  return databaseFactoryInstance;
}

export function resetDatabaseFactory(): void {
  databaseFactoryInstance = null;
}

