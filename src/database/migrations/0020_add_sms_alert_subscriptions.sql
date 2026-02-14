-- Migration: Add SMS alert subscriptions table
-- Created: 2024
-- Description: Create sms_alert_subscriptions table for water quality SMS alerts

CREATE TABLE IF NOT EXISTS sms_alert_subscriptions (
  id SERIAL PRIMARY KEY,
  
  -- Phone and location information
  phone_number VARCHAR(15) NOT NULL,
  country_code VARCHAR(5) DEFAULT '+91' NOT NULL,
  location_state VARCHAR(100) NOT NULL,
  location_city VARCHAR(100) NOT NULL,
  location_district VARCHAR(100),
  
  -- Alert preferences
  alert_types TEXT[] NOT NULL, -- JSON array of alert type slugs: ['critical', 'daily', 'contamination', 'policy', 'remediation', 'health']
  frequency VARCHAR(20) NOT NULL, -- 'instant', 'daily', 'weekly'
  language VARCHAR(10) DEFAULT 'en' NOT NULL, -- 'en', 'hi', 'mr', 'ta', 'te', 'bn', 'gu'
  
  -- Verification and activation
  is_verified BOOLEAN DEFAULT FALSE NOT NULL,
  is_active BOOLEAN DEFAULT FALSE NOT NULL,
  verification_code VARCHAR(6),
  verification_sent_at TIMESTAMP,
  verification_attempts INTEGER DEFAULT 0,
  last_verification_attempt_at TIMESTAMP,
  
  -- Subscription tracking
  subscribed_at TIMESTAMP,
  unsubscribed_at TIMESTAMP,
  last_alert_sent_at TIMESTAMP,
  
  -- Audit fields
  created_by INTEGER,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_by INTEGER,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL,
  is_deleted BOOLEAN DEFAULT FALSE NOT NULL,
  deleted_by INTEGER,
  deleted_at TIMESTAMP
);

-- Create indexes
CREATE INDEX sms_subscriptions_phone_number_idx ON sms_alert_subscriptions(phone_number);
CREATE INDEX sms_subscriptions_location_idx ON sms_alert_subscriptions(location_state, location_city);
CREATE INDEX sms_subscriptions_is_active_is_deleted_idx ON sms_alert_subscriptions(is_active, is_deleted);
CREATE INDEX sms_subscriptions_is_verified_idx ON sms_alert_subscriptions(is_verified);
CREATE INDEX sms_subscriptions_created_at_idx ON sms_alert_subscriptions(created_at);

-- Create unique constraint on active subscriptions (same phone can't subscribe to same location twice)
CREATE UNIQUE INDEX sms_subscriptions_unique_active_idx 
  ON sms_alert_subscriptions(phone_number, location_city) 
  WHERE is_deleted = FALSE AND is_active = TRUE;

-- Add constraint for frequency enum
ALTER TABLE sms_alert_subscriptions ADD CONSTRAINT sms_subscriptions_frequency_check 
  CHECK (frequency IN ('instant', 'daily', 'weekly'));

-- Add constraint for language enum
ALTER TABLE sms_alert_subscriptions ADD CONSTRAINT sms_subscriptions_language_check 
  CHECK (language IN ('en', 'hi', 'mr', 'ta', 'te', 'bn', 'gu'));
