import { eq, and } from 'drizzle-orm';
import { db } from '../../../database/drizzle';
import { smsAlertSubscriptions, AlertType, Frequency, SmsLanguage } from './schema';
import { SmsSubscriptionRequest, SubscriptionStatusResponse } from './interface';

/**
 * Create a new SMS subscription
 */
export async function createSubscription(
  request: SmsSubscriptionRequest,
  phoneNormalized: string, // Normalized 10-digit phone
  userId?: number
): Promise<{ id: number; requires_verification: boolean }> {
  const [result] = await db
    .insert(smsAlertSubscriptions)
    .values({
      phone_number: phoneNormalized,
      email: request.email,
      country_code: '+91',
      location_state: request.location.state,
      location_city: request.location.city,
      location_district: request.location.district,
      alert_types: request.alert_types,
      frequency: request.frequency,
      language: request.language,
      is_verified: true,
      is_active: true,
      subscribed_at: new Date(),
      verification_code: null,
      verification_sent_at: null,
      created_by: userId,
    })
    .returning({ id: smsAlertSubscriptions.id });

  return {
    id: result.id,
    requires_verification: false,
  };
}

/**
 * Find subscription by phone and city
 */
export async function findSubscription(
  phoneNumber: string,
  locationCity: string
): Promise<typeof smsAlertSubscriptions.$inferSelect | null> {
  const [subscription] = await db
    .select()
    .from(smsAlertSubscriptions)
    .where(
      and(
        eq(smsAlertSubscriptions.phone_number, phoneNumber),
        eq(smsAlertSubscriptions.location_city, locationCity),
        eq(smsAlertSubscriptions.is_deleted, false)
      )
    );

  return subscription || null;
}

/**
 * Find subscription by ID
 */
export async function findSubscriptionById(
  id: number
): Promise<typeof smsAlertSubscriptions.$inferSelect | null> {
  const [subscription] = await db
    .select()
    .from(smsAlertSubscriptions)
    .where(
      and(
        eq(smsAlertSubscriptions.id, id),
        eq(smsAlertSubscriptions.is_deleted, false)
      )
    );

  return subscription || null;
}

/**
 * Verify OTP and activate subscription
 */
export async function verifyAndActivate(
  id: number,
  providedOtp: string,
  userId?: number
): Promise<{ success: boolean; message: string }> {
  const subscription = await findSubscriptionById(id);

  if (!subscription) {
    return { success: false, message: 'Subscription not found' };
  }

  if (subscription.verification_code !== providedOtp) {
    // Increment attempts
    await db
      .update(smsAlertSubscriptions)
      .set({
        verification_attempts: (subscription.verification_attempts || 0) + 1,
        last_verification_attempt_at: new Date(),
      })
      .where(eq(smsAlertSubscriptions.id, id));

    // Fail if too many attempts (max 3)
    if ((subscription.verification_attempts || 0) >= 3) {
      return { success: false, message: 'Too many failed verification attempts. Please try again later.' };
    }

    return { success: false, message: 'Invalid verification code' };
  }

  // OTP is valid - activate subscription
  await db
    .update(smsAlertSubscriptions)
    .set({
      is_verified: true,
      is_active: true,
      subscribed_at: new Date(),
      verification_code: null,
      updated_by: userId,
    })
    .where(eq(smsAlertSubscriptions.id, id));

  return { success: true, message: 'Subscription verified and activated' };
}

/**
 * Soft delete a subscription
 */
export async function deleteSubscription(
  id: number,
  userId?: number
): Promise<boolean> {
  const result = await db
    .update(smsAlertSubscriptions)
    .set({
      is_deleted: true,
      is_active: false,
      unsubscribed_at: new Date(),
      deleted_by: userId,
      deleted_at: new Date(),
    })
    .where(eq(smsAlertSubscriptions.id, id));

  return (result.rowCount ?? 0) > 0;
}

/**
 * Find subscriptions by location for alert broadcasting
 */
export async function findSubscriptionsByLocation(
  state: string,
  city: string
): Promise<typeof smsAlertSubscriptions.$inferSelect[]> {
  return db
    .select()
    .from(smsAlertSubscriptions)
    .where(
      and(
        eq(smsAlertSubscriptions.location_state, state),
        eq(smsAlertSubscriptions.location_city, city),
        eq(smsAlertSubscriptions.is_active, true),
        eq(smsAlertSubscriptions.is_deleted, false)
      )
    );
}

/**
 * Find subscriptions by phone for user's existing subscriptions
 */
export async function findSubscriptionsByPhone(
  phoneNumber: string
): Promise<typeof smsAlertSubscriptions.$inferSelect[]> {
  return db
    .select()
    .from(smsAlertSubscriptions)
    .where(
      and(
        eq(smsAlertSubscriptions.phone_number, phoneNumber),
        eq(smsAlertSubscriptions.is_deleted, false)
      )
    );
}

/**
 * Update last alert sent time
 */
export async function updateLastAlertSent(id: number): Promise<boolean> {
  const result = await db
    .update(smsAlertSubscriptions)
    .set({ last_alert_sent_at: new Date() })
    .where(eq(smsAlertSubscriptions.id, id));

  return (result.rowCount ?? 0) > 0;
}

/**
 * Format subscription for API response
 */
export function formatSubscriptionResponse(
  sub: typeof smsAlertSubscriptions.$inferSelect
): SubscriptionStatusResponse {
  return {
    subscription_id: sub.id,
    phone_number: maskPhoneNumber(sub.phone_number),
    location_state: sub.location_state,
    location_city: sub.location_city,
    alert_types: sub.alert_types as AlertType[],
    frequency: sub.frequency as Frequency,
    language: sub.language as SmsLanguage,
    is_verified: sub.is_verified,
    is_active: sub.is_active,
    subscribed_at: sub.subscribed_at?.toISOString(),
    last_alert_sent_at: sub.last_alert_sent_at?.toISOString(),
  };
}

/**
 * Mask phone number for display (show last 2 digits only)
 */
function maskPhoneNumber(phone: string): string {
  if (phone.length >= 2) {
    return 'XXXXX' + phone.slice(-2);
  }
  return 'XXXXXXXXXX';
}
