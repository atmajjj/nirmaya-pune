import { SmsAlertSubscription, AlertType, Frequency, SmsLanguage } from './schema';

/**
 * SMS subscription request body
 */
export interface SmsSubscriptionRequest {
  phone_number: string; // Expects: 10 digits or +91XXXXXXXXXX (will be normalized) - optional for email-only subscriptions
  email?: string; // Email address for verification
  location: {
    state: string;
    city: string;
    district?: string;
  };
  alert_types: AlertType[]; // Array of alert type slugs
  frequency: Frequency;
  language: SmsLanguage;
  consent: boolean; // User consent to receive email alerts
}

/**
 * SMS subscription response
 */
export interface SmsSubscriptionResponse {
  success: boolean;
  subscription_id?: number;
  requires_verification: boolean;
  message: string;
  phone_number?: string; // Masked: 98765XXX10
}

/**
 * SMS verification request
 */
export interface SmsVerifyRequest {
  phone_number: string;
  location_city: string; // Need to identify which subscription to verify
  verification_code: string; // 6-digit OTP
}

/**
 * SMS verification response
 */
export interface SmsVerifyResponse {
  success: boolean;
  message: string;
  is_active?: boolean;
}

/**
 * SMS unsubscribe request
 */
export interface SmsUnsubscribeRequest {
  phone_number: string;
  location_city: string;
}

/**
 * SMS unsubscribe response
 */
export interface SmsUnsubscribeResponse {
  success: boolean;
  message: string;
}

/**
 * SMS locations response
 */
export interface Location {
  state: string;
  cities: string[];
}

export interface SmsLocationsResponse {
  success: boolean;
  locations: Location[];
  message: string;
}

/**
 * Subscription status response
 */
export interface SubscriptionStatusResponse {
  subscription_id: number;
  phone_number: string;
  location_state: string;
  location_city: string;
  alert_types: AlertType[];
  frequency: Frequency;
  language: SmsLanguage;
  is_verified: boolean;
  is_active: boolean;
  subscribed_at?: string;
  last_alert_sent_at?: string;
}

/**
 * Type for database operations
 */
export interface SubscriptionWithOptionalUser extends SmsAlertSubscription {
  user?: {
    id: number;
    full_name: string;
    email: string;
  };
}
