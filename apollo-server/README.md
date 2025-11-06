# Apollo Server - BFF Architecture

This is a Backend for Frontend (BFF) implementation using Apollo GraphQL Server with MongoDB, following a scalable layered architecture.

## Architecture Overview

```
┌─────────────────┐
│  GraphQL API    │  (Apollo Server - BFF Layer)
└────────┬────────┘
         │
┌────────▼────────┐
│   Resolvers     │  (GraphQL resolvers (controllers))
└────────┬────────┘
         │
┌────────▼────────┐
│    Services     │  (Business logic & data transformation - BFF core)
└────────┬────────┘
         │
┌────────▼────────┐
│  Repositories   │  (Data access layer)
└────────┬────────┘
         │
┌────────▼────────┐
│        DB       │  (MongoDB, Redis)
└─────────────────┘
```

## Features

- **BFF Pattern**: Service layer aggregates and transforms data for the frontend
- **Layered Architecture**: Clear separation of concerns (Resolvers → Services → Repositories → Database)
- **MongoDB Integration**: Persistent data storage with Mongoose
- **Error Handling**: Custom error classes with proper error codes
- **Authentication**: JWT and Firebase token support
- **Type Safety**: TypeScript with generated GraphQL types
- **Validation**: Input validation in service layer

## Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. Install dependencies:
```bash
cd apollo-server
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and set your MongoDB connection string:
```
MONGODB_URI=mongodb://localhost:27017/appa_practice
```

For MongoDB Atlas:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/appa_practice
```

3. Generate GraphQL types:
```bash
npm run codegen
```

4. Start the server:
```bash
npm start
```

The server will start at `http://localhost:4000/graphql`

## Project Structure

```
apollo-server/
├── src/
│   ├── database/        # Database layer (strategies, factory, connection helpers)
│   ├── models/          # Mongoose models/schemas
│   ├── repositories/   # Data access layer
│   ├── services/        # Business logic & BFF aggregation layer
│   ├── resolvers/       # GraphQL resolvers
│   ├── utils/           # Utilities (errors, helpers)
│   ├── helper/          # Helper functions (auth, etc.)
│   └── index.ts         # Server entry point
├── graphql/
│   └── typdefs.graphql.ts  # GraphQL schema
└── dist/                # Compiled JavaScript

```

## BFF Pattern Benefits

1. **Data Aggregation**: Services can aggregate data from multiple sources (future: microservices)
2. **Data Transformation**: Transform backend data to frontend-optimized format
3. **Client-Specific Logic**: Handle mobile app specific requirements
4. **Single Endpoint**: Frontend only needs to know about one GraphQL endpoint
5. **Performance**: Reduce over-fetching and under-fetching issues

## Adding New Features

### 1. Add a new Model

Create a model in `src/models/`:
```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface IMyModel extends Document {
  // fields
}

const MyModelSchema = new Schema<IMyModel>({
  // schema definition
});

export const MyModel = mongoose.model<IMyModel>('MyModel', MyModelSchema);
```

### 2. Add a Repository

Create a repository in `src/repositories/`:
```typescript
import { MyModel, IMyModel } from '../models/MyModel.js';

export class MyModelRepository {
  async findAll(): Promise<IMyModel[]> {
    return MyModel.find().exec();
  }
  // ... other methods
}
```

### 3. Add a Service

Create a service in `src/services/`:
```typescript
import { MyModelRepository } from '../repositories/MyModelRepository.js';

export class MyModelService {
  constructor(private repository: MyModelRepository) {}
  
  async getAll(): Promise<IMyModel[]> {
    // Business logic here
    // Can aggregate from multiple repositories/services
    return this.repository.findAll();
  }
}
```

### 4. Add to GraphQL Schema

Update `graphql/typdefs.graphql.ts` with your new types and operations.

### 5. Add Resolvers

Update `src/resolvers/index.ts` to add your resolvers.

### 6. Regenerate Types

```bash
npm run codegen
```

## Future Enhancements

- [ ] Add caching layer (Redis)
- [ ] Add rate limiting
- [ ] Add request logging/monitoring
- [ ] Add GraphQL subscriptions
- [ ] Integrate with external microservices
- [ ] Add API versioning
- [ ] Add comprehensive testing

## Environment Variables

- `MONGODB_URI`: MongoDB connection string
- `PORT`: Server port (default: 4000)
- `JWT_SECRET`: Secret key for JWT tokens
- `FIREBASE_SERVICE_ACCOUNT_PATH`: Path to Firebase service account JSON
- `FIREBASE_SERVICE_ACCOUNT_JSON`: Firebase service account JSON as string
- `GOOGLE_APPLICATION_CREDENTIALS`: Path to Google application credentials

## Error Handling

The application uses custom error classes:
- `NotFoundError`: Resource not found (404)
- `ValidationError`: Input validation failed (400)
- `UnauthorizedError`: Authentication failed (401)
- `ConflictError`: Resource conflict (409)
- `AppError`: Generic application error (500)

Errors are automatically formatted and returned to the client with appropriate status codes.

