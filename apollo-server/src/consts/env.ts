import dotenv from 'dotenv';

dotenv.config();

/**
 * Environment configuration object
 * All environment variables should be accessed through this object
 */
export const ENV = {
  PORT: process.env.PORT || '4000',
  DB_TYPE: process.env.DB_TYPE || 'mongodb',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/appa_practice',
  // Add more environment variables here as needed
} as const;

/**
 * Validates that required environment variables are set
 * Call this function during app initialization if needed
 */
export const validateEnv = (): void => {
  const required: Array<keyof typeof ENV> = [
    // Add required environment variables here
    // 'MONGODB_URI',
  ];

  const missing = required.filter((key) => !ENV[key]);

  if (missing.length > 0) {
    console.warn(
      `⚠️  Missing required environment variables: ${missing.join(', ')}`
    );
  }
};

/**
 * Environment configuration type
 * Use this type when you need to type environment-related variables
 */
export type EnvConfig = typeof ENV;

