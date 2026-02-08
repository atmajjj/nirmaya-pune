import dotenv from 'dotenv';

// Load environment-specific .env file FIRST based on NODE_ENV
// This ensures correct values before any other imports
const nodeEnv = process.env.NODE_ENV || 'development';
if (nodeEnv === 'development') {
  dotenv.config({ path: '.env.dev' });
} else if (nodeEnv === 'production') {
  dotenv.config({ path: '.env.prod' });
} else if (nodeEnv === 'test') {
  dotenv.config({ path: '.env.test' });
}
// Fallback to default .env only for missing values
dotenv.config();

import { cleanEnv, port, str, num } from 'envalid';
import { logger } from './logger';

/**
 * Validate all required environment variables for the application
 * Throws an error if any required variable is missing or invalid
 */
export const validateEnv = () => {
  const env = cleanEnv(process.env, {
    // Environment
    NODE_ENV: str({ choices: ['development', 'production', 'test'], default: 'development' }),
    
    // Server configuration
    JWT_SECRET: str(),
    PORT: port({ default: 8000 }),

    // Database configuration - using DATABASE_URL for connection
    DATABASE_URL: str(),

    // Redis configuration (optional)
    REDIS_HOST: str({ default: 'localhost' }),
    REDIS_PORT: num({ default: 6379 }),
    REDIS_PASSWORD: str({ default: '' }),
    REDIS_URL: str({ default: '' }),

    // AWS S3 configuration
    AWS_ACCESS_KEY: str(),
    AWS_SECRET_KEY: str(),
    AWS_REGION: str({ default: 'us-east-1' }),
    AWS_ENDPOINT: str(),
    AWS_BUCKET_NAME: str(),

    // Email configuration
    EMAIL_USER: str(),
    EMAIL_PASSWORD: str(),
    APP_NAME: str({ default: 'Nirmaya' }),

    // Security configuration
    ALLOWED_ORIGINS: str(),
    FRONTEND_URL: str({ desc: 'Frontend URL for invitation links' }),
    
    // File upload configuration
    ALLOWED_FILE_TYPES: str({ default: 'application/pdf,text/plain,text/markdown,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document' }),

    // Chatbot - OpenAI LLM
    OPENAI_API_KEY: str({ desc: 'OpenAI API key for LLM' }),

    // Chatbot - Groq LLM (kept as fallback)
    GROQ_API_KEY: str({ desc: 'Groq API key for LLM', default: '' }),

    // Chatbot - Pinecone Vector DB
    PINECONE_API_KEY: str({ desc: 'Pinecone API key for vector storage' }),
    PINECONE_INDEX_NAME: str({ default: 'nira', desc: 'Pinecone index name' }),

    // Chatbot - HuggingFace Embeddings
    HUGGINGFACE_TOKEN: str({ desc: 'HuggingFace token for BGE-M3 embeddings' }),
  });

  // Additional JWT secret validation
  if (env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long for security');
  }

  logger.info('✅ Environment variables validated.');
  return env;
};

/**
 * Singleton validated environment configuration
 * Import and use this instead of process.env for type safety and validation
 * 
 * @example
 * import { config } from '@utils/validateEnv';
 * const port = config.PORT;
 * const isDev = config.isDevelopment;
 */
export const config = validateEnv();

/**
 * Environment helper utilities
 */
export const isDevelopment = config.NODE_ENV === 'development';
export const isProduction = config.NODE_ENV === 'production';
export const isTest = config.NODE_ENV === 'test';
