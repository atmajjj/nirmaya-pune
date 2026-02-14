import { Router } from 'express';
import Route from '../../interfaces/route.interface';
import subscribeRouter from './apis/subscribe';
import verifyRouter from './apis/verify';
import unsubscribeRouter from './apis/unsubscribe';
import locationsRouter from './apis/locations';

/**
 * SMS Alerts Feature
 * Provides SMS-based water quality alert subscriptions
 * Users can subscribe to alerts for specific locations
 * Alerts sent via Twilio SMS service
 * 
 * Features:
 * - OTP verification for subscription
 * - Multi-language support (7 languages)
 * - Alert type selection (6 types)
 * - Frequency control (instant, daily, weekly)
 * - Unsubscribe anytime
 */
export default class SmsAlertsRoute implements Route {
  public path = '/sms-alerts';
  public router = Router();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // POST /api/sms-alerts/subscribe - Create new subscription with OTP
    this.router.use(`${this.path}/subscribe`, subscribeRouter);

    // POST /api/sms-alerts/verify - Verify OTP and activate subscription
    this.router.use(`${this.path}/verify`, verifyRouter);

    // POST /api/sms-alerts/unsubscribe - Unsubscribe from alerts
    this.router.use(`${this.path}/unsubscribe`, unsubscribeRouter);

    // GET /api/sms-alerts/locations - Get available locations
    this.router.use(`${this.path}/locations`, locationsRouter);
  }
}
