import App from './app';
import { logger } from './utils/logger';
import UserRoute from './features/user';
import AuthRoute from './features/auth';
import UploadRoute from './features/upload';
import AdminInviteRoute from './features/admin-invite';
import ChatbotRoute from './features/chatbot';
import NirmayaEngineRoute from './features/hmpi-engine';
import { HMPIReportRoutes } from './features/hmpi-report';
import ResearcherRoute from './features/researcher';
import DataSourcesRoute from './features/data-sources';
import AdminStatsRoute from './features/admin-stats';
import StandardsRoute from './features/standards';
import PolicymakerRoute from './features/policymaker';
import SmsAlertsRoute from './features/sms-alerts';
import { connectWithRetry, pool } from './database/drizzle';
// import { redisClient, testRedisConnection } from './utils/redis';
import { setupGracefulShutdown } from './utils/gracefulShutdown';

let server: import('http').Server;

async function bootstrap() {
  try {
    logger.info('🚀 Starting Nirmaya Backend...');

    // Connect to database with retry (useful in containerized environments)
    const dbConnected = await connectWithRetry(5, 1000);
    if (!dbConnected) {
      throw new Error('Failed to connect to database after multiple retries');
    }
    logger.info('✅ Database connected');

    // Initialize Redis connection
    // await testRedisConnection();

    // Start Express app
    const app = new App([
      new AuthRoute(),
      new UserRoute(),
      new UploadRoute(),
      new AdminInviteRoute(),
      new AdminStatsRoute(),
      new ChatbotRoute(),
      new NirmayaEngineRoute(),
      new HMPIReportRoutes(),
      new ResearcherRoute(),
      new DataSourcesRoute(),
      new StandardsRoute(),
      new PolicymakerRoute(),
      new SmsAlertsRoute(),
    ]);

    // Initialize Telegram bot after app is created
    await (app as any).initializeTelegramBot();

    server = app.listen();

    // Setup graceful shutdown with resources
    setupGracefulShutdown({
      server,
      database: pool,
      // redis: redisClient, // Redis disabled
    });

    logger.info('✅ Nirmaya Backend started successfully!');
  } catch (error) {
    logger.error('App failed to start', { 
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    process.exit(1); // Stop if critical services fail
  }
}

bootstrap();
