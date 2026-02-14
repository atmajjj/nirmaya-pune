import dotenv from 'dotenv';

// Load .env file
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
    SMTP_HOST: str({ default: 'smtp.gmail.com' }),
    SMTP_PORT: num({ default: 587 }),
    EMAIL_USER: str(),
    EMAIL_PASSWORD: str(),
    APP_NAME: str({ default: 'Nirmaya' }),

    // Security configuration
    ALLOWED_ORIGINS: str(),
    FRONTEND_URL: str({ desc: 'Frontend URL for invitation links' }),

    // File upload configuration
    ALLOWED_FILE_TYPES: str({ default: 'application/pdf,text/plain,text/markdown,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document' }),

    // Chatbot - Groq LLM
    GROQ_API_KEY: str({ desc: 'Groq API key for LLM', default: '' }),
    // Chatbot - OpenAI LLM
    OPENAI_API_KEY: str({ desc: 'OpenAI API key for LLM', default: '' }),
    LLM_PROVIDER: str({ desc: 'LLM provider: groq or openai', default: 'groq' }),
    LLM_MODEL: str({ desc: 'LLM model name', default: '' }),

    // Chatbot - Pinecone Vector DB
    PINECONE_API_KEY: str({ desc: 'Pinecone API key for vector storage', default: '' }),
    PINECONE_INDEX_NAME: str({ default: 'nira', desc: 'Pinecone index name' }),

    // Chatbot - HuggingFace Embeddings
    HUGGINGFACE_TOKEN: str({ desc: 'HuggingFace token for BGE-M3 embeddings', default: '' }),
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
