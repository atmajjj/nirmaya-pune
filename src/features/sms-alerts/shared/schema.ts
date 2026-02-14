import {
  pgTable,
  serial,
  text,
  timestamp,
  boolean,
  integer,
  varchar,
  index,
} from 'drizzle-orm/pg-core';

/**
 * SMS alert type enum values
 */
export const alertTypes = ['critical', 'daily', 'contamination', 'policy', 'remediation', 'health'] as const;
export type AlertType = (typeof alertTypes)[number];

/**
 * SMS frequency enum values
 */
export const frequencies = ['instant', 'daily', 'weekly'] as const;
export type Frequency = (typeof frequencies)[number];

/**
 * SMS language enum values
 */
export const languages = ['en', 'hi', 'mr', 'ta', 'te', 'bn', 'gu'] as const;
export type SmsLanguage = (typeof languages)[number];

/**
 * SMS Alert Subscriptions table schema
 * Stores user subscriptions for water quality SMS alerts
 *
 * Indexes:
 * - phone_number_idx: Quick lookup by phone
 * - location_idx: Query alerts for specific locations
 * - is_active_is_deleted_idx: Filter active subscriptions
 * - is_verified_idx: Track verification status
 * - created_at_idx: For sorting/pagination
 * - unique_active_idx: Prevent duplicate subscriptions
 */
export const smsAlertSubscriptions = pgTable(
  'sms_alert_subscriptions',
  {
    id: serial('id').primaryKey(),

    // Phone and location information
    phone_number: varchar('phone_number', { length: 15 }).notNull(),
    email: varchar('email', { length: 255 }),
    country_code: varchar('country_code', { length: 5 }).default('+91').notNull(),
    location_state: varchar('location_state', { length: 100 }).notNull(),
    location_city: varchar('location_city', { length: 100 }).notNull(),
    location_district: varchar('location_district', { length: 100 }),

    // Alert preferences
    alert_types: text('alert_types')
      .array()
      .$type<AlertType[]>()
      .notNull(),
    frequency: text('frequency')
      .$type<Frequency>()
      .notNull(),
    language: varchar('language', { length: 10 })
      .$type<SmsLanguage>()
      .default('en')
      .notNull(),

    // Verification and activation
    is_verified: boolean('is_verified').default(false).notNull(),
    is_active: boolean('is_active').default(false).notNull(),
    verification_code: varchar('verification_code', { length: 6 }),
    verification_sent_at: timestamp('verification_sent_at'),
    verification_attempts: integer('verification_attempts').default(0),
    last_verification_attempt_at: timestamp('last_verification_attempt_at'),

    // Subscription tracking
    subscribed_at: timestamp('subscribed_at'),
    unsubscribed_at: timestamp('unsubscribed_at'),
    last_alert_sent_at: timestamp('last_alert_sent_at'),

    // Audit fields
    created_by: integer('created_by'),
    created_at: timestamp('created_at').defaultNow().notNull(),
    updated_by: integer('updated_by'),
    updated_at: timestamp('updated_at').defaultNow().notNull(),
    is_deleted: boolean('is_deleted').default(false).notNull(),
    deleted_by: integer('deleted_by'),
    deleted_at: timestamp('deleted_at'),
  },
  table => ({
    // Composite indexes
    locationIdx: index('sms_subscriptions_location_idx').on(table.location_state, table.location_city),
    activeDeletedIdx: index('sms_subscriptions_is_active_is_deleted_idx').on(table.is_active, table.is_deleted),
    phoneIdx: index('sms_subscriptions_phone_number_idx').on(table.phone_number),
    verifiedIdx: index('sms_subscriptions_is_verified_idx').on(table.is_verified),
    createdAtIdx: index('sms_subscriptions_created_at_idx').on(table.created_at),

    // Constraints and partial indexes are enforced in migrations.
  })
);

export type SmsAlertSubscription = typeof smsAlertSubscriptions.$inferSelect;
export type NewSmsAlertSubscription = typeof smsAlertSubscriptions.$inferInsert;
