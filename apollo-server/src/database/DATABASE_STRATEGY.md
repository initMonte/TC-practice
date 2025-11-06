# Database Strategy Pattern

This codebase now supports multiple database strategies, allowing you to switch between MongoDB, SQL databases, Redis, or use them simultaneously.

## Architecture Overview

The database layer is organized as follows:

```
src/
├── domain/                    # DB-agnostic domain models and interfaces
│   ├── models/               # Shared domain models (Book, User)
│   └── repositories/         # Repository interfaces
├── database/                 # Database strategy implementation
│   ├── strategies/          # Database strategy implementations
│   │   ├── IDatabaseStrategy.ts
│   │   └── MongoDBStrategy.ts
│   ├── DatabaseFactory.ts   # Factory to manage strategies
│   └── index.ts             # Database connection helpers (connectDatabase, disconnectDatabase)
├── MongoDB/                 # MongoDB-specific implementations
│   ├── models/              # Mongoose models
│   └── repositories/       # MongoDB repository implementations
```

## Usage

### Default Configuration (MongoDB)

By default, the system uses MongoDB. No configuration needed:

```typescript
import { connectDatabase } from './database';

await connectDatabase(); // Uses MongoDB by default
```

### Custom Configuration

You can specify which database strategy to use:

```typescript
import { connectDatabase, DatabaseConfig } from './database';

// Use MongoDB only
const config: DatabaseConfig = {
  primary: 'mongodb'
};

await connectDatabase(config);
```

### Using Multiple Databases (Hybrid Mode)

You can use multiple databases simultaneously:

```typescript
import { connectDatabase, DatabaseConfig } from './database';

// Use MongoDB as primary, Redis as secondary
const config: DatabaseConfig = {
  primary: 'mongodb',
  secondary: ['redis']
};

await connectDatabase(config);
```

### Environment Variables

You can also configure via environment variables:

```bash
# .env file
DB_TYPE=mongodb          # Options: mongodb, sql, redis, hybrid
```

## Adding New Database Strategies

To add a new database strategy (e.g., PostgreSQL, MySQL):

1. **Create a new strategy class** in `src/database/strategies/`:

```typescript
import { IDatabaseStrategy } from './IDatabaseStrategy';
import { IBookRepository, IUserRepository } from '../../domain/repositories';

export class PostgreSQLStrategy implements IDatabaseStrategy {
  getName(): string {
    return 'PostgreSQL';
  }

  async connect(): Promise<void> {
    // Initialize PostgreSQL connection
  }

  async disconnect(): Promise<void> {
    // Close PostgreSQL connection
  }

  getBookRepository(): IBookRepository {
    // Return PostgreSQL implementation
  }

  getUserRepository(): IUserRepository {
    // Return PostgreSQL implementation
  }
}
```

2. **Create repository implementations** in `src/PostgreSQL/repositories/`:

```typescript
import { IBookRepository } from '../../domain/repositories/IBookRepository';
import { Book, BookInput } from '../../domain/models/Book';

export class PostgreSQLBookRepository implements IBookRepository {
  // Implement all interface methods
}
```

3. **Register the strategy** in `DatabaseFactory.ts`:

```typescript
case 'postgresql':
  if (!this.strategies.has('postgresql')) {
    this.strategies.set('postgresql', new PostgreSQLStrategy());
  }
  break;
```

## Repository Pattern

All repositories implement interfaces defined in `src/domain/repositories/`:

- `IBookRepository` - Book data operations
- `IUserRepository` - User data operations

Services use these interfaces, not concrete implementations, making it easy to swap database strategies.

## Benefits

1. **Flexibility**: Switch between databases without changing service code
2. **Testability**: Easy to mock repositories for testing
3. **Scalability**: Use multiple databases for different purposes (e.g., MongoDB for documents, Redis for caching)
4. **Maintainability**: Clear separation of concerns

## Current Status

- ✅ MongoDB strategy implemented
- ⚠️ SQL strategy - placeholder (ready for implementation)
- ⚠️ Redis strategy - placeholder (ready for implementation)

## Example: Using Redis for Caching

When Redis strategy is implemented, you could use it like this:

```typescript
const config: DatabaseConfig = {
  primary: 'mongodb',      // Primary data store
  secondary: ['redis']     // Cache layer
};

await connectDatabase(config);

// Access Redis strategy
const redisStrategy = databaseFactory.getStrategy('redis');
// Use Redis for caching operations
```

