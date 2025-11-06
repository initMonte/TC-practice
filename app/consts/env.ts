import { APOLLO_SERVER_URL } from '@env';

/**
 * Environment configuration object
 * All environment variables should be accessed through this object
 */
export const ENV = {
  APOLLO_SERVER_URL: APOLLO_SERVER_URL || 'http://10.0.2.2:4000/graphql',
  // Add more environment variables here as needed
} as const;

/**
 * Validates that required environment variables are set
 * Call this function during app initialization if needed
 */
export const validateEnv = (): void => {
  const required: Array<keyof typeof ENV> = [
    // Add required environment variables here
    // 'APOLLO_SERVER_URL',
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

