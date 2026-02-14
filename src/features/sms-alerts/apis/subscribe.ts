import { Router, Response } from 'express';
import { z } from 'zod';
import validationMiddleware from '../../../middlewares/validation.middleware';
import { ResponseFormatter } from '../../../utils/responseFormatter';
import { asyncHandler } from '../../../utils/controllerHelpers';
import { createSubscription } from '../shared/queries';
import { SmsSubscriptionResponse } from '../shared/interface';
import { normalizePhoneNumber, isValidIndianPhone } from '../shared/phone-validator';
import { createTransporter, EMAIL_SENDER, APP_NAME } from '../../../utils/emailConfig';

const subscribeSchema = z.object({
  phoneNumber: z.string().optional(),
  phone_number: z.string().optional(),
  email: z.string().email('Please enter a valid email address'),
  location: z.object({
    state: z.string().min(2),
    city: z.string().min(2),
    district: z.string().optional(),
  }),
  alertTypes: z.array(z.enum(['critical', 'daily', 'contamination', 'policy', 'remediation', 'health']))
    .min(1, 'At least one alert type must be selected').optional(),
  alert_types: z.array(z.enum(['critical', 'daily', 'contamination', 'policy', 'remediation', 'health']))
    .min(1, 'At least one alert type must be selected').optional(),
  frequency: z.enum(['instant', 'daily', 'weekly']),
  language: z.enum(['en', 'hi', 'mr', 'ta', 'te', 'bn', 'gu']).optional().default('en'),
  consent: z.boolean().refine(val => val === true, 'You must consent to receive email alerts'),
}).refine(data => data.alertTypes || data.alert_types, {
  message: 'At least one alert type must be selected',
});

const handler = asyncHandler(async (req: any, res: Response) => {
  console.log('[SMS Subscribe] Request received:', JSON.stringify(req.body, null, 2));
  const requestBody = req.body as z.infer<typeof subscribeSchema>;

  // Normalize field names (accept both camelCase and snake_case)
  const phoneNumber = requestBody.phoneNumber || requestBody.phone_number || '';
  const alertTypes = requestBody.alertTypes || requestBody.alert_types || ['critical'];
  const language = requestBody.language || 'en';

  // Use email as primary identifier (phone is optional)
  const normalizedPhone = phoneNumber && isValidIndianPhone(phoneNumber) 
    ? normalizePhoneNumber(phoneNumber) 
    : `e${Date.now().toString().slice(-8)}`; // Generate short unique placeholder for phone field
  console.log('[Email Subscribe] Using identifier:', normalizedPhone);

  try {
    console.log('[Email Subscribe] Creating subscription...');
    // Create subscription in database
    const { id } = await createSubscription(
      {
        phone_number: normalizedPhone,
        email: requestBody.email,
        location: requestBody.location,
        alert_types: alertTypes,
        frequency: requestBody.frequency,
        language: language,
        consent: true,
      },
      normalizedPhone,
      req.userId // User ID if authenticated
    );
    console.log('[Email Subscribe] Subscription created with ID:', id);

    console.log('[Email Subscribe] Attempting to send alert email...');
    try {
      const transporter = createTransporter();
      await transporter.sendMail({
        from: `"${APP_NAME}" <${EMAIL_SENDER}>`,
        to: requestBody.email,
        subject: `Welcome to ${APP_NAME} Water Quality Monitoring System`,
        html: `
          <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; color: #1a202c; line-height: 1.6;">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); color: white; padding: 24px 32px; text-align: center;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 600; letter-spacing: -0.5px;">${APP_NAME}</h1>
              <p style="margin: 8px 0 0; font-size: 16px; opacity: 0.9;">Water Quality Monitoring System</p>
            </div>
            
            <!-- Main Content -->
            <div style="background: #ffffff; padding: 32px; border: 1px solid #e2e8f0; border-top: none;">
              <h2 style="color: #1a202c; margin: 0 0 16px; font-size: 20px; font-weight: 600;">Subscription Confirmed</h2>
              
              <p style="margin: 0 0 20px; color: #4a5568; font-size: 16px;">
                Dear Valued User,
              </p>
              
              <p style="margin: 0 0 20px; color: #4a5568; font-size: 16px;">
                Thank you for subscribing to ${APP_NAME}'s Water Quality Alert System. You will now receive timely notifications about water quality conditions in your area.
              </p>
              
              <!-- Subscription Details -->
              <div style="background: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 24px 0;">
                <h3 style="margin: 0 0 12px; color: #2d3748; font-size: 16px; font-weight: 600;">Your Subscription Details</h3>
                <div style="color: #4a5568; font-size: 14px;">
                  <p style="margin: 0 0 8px;"><strong>Location:</strong> ${requestBody.location.city}, ${requestBody.location.state}</p>
                  <p style="margin: 0 0 8px;"><strong>Alert Types:</strong> ${alertTypes.map(type => type.charAt(0).toUpperCase() + type.slice(1)).join(', ')}</p>
                  <p style="margin: 0 0 8px;"><strong>Frequency:</strong> ${requestBody.frequency.charAt(0).toUpperCase() + requestBody.frequency.slice(1)}</p>
                  <p style="margin: 0;"><strong>Language:</strong> ${language === 'en' ? 'English' : language}</p>
                </div>
              </div>
              
              <!-- Sample Alert -->
              <div style="border: 1px solid #fed7d7; border-left: 4px solid #e53e3e; background: #fffaf0; border-radius: 6px; padding: 16px; margin: 24px 0;">
                <div style="display: flex; align-items: start;">
                  <div style="color: #e53e3e; margin-right: 12px; font-size: 18px;">⚠️</div>
                  <div>
                    <h4 style="margin: 0 0 8px; color: #c53030; font-size: 16px; font-weight: 600;">Sample Water Quality Alert</h4>
                    <p style="margin: 0 0 8px; color: #744210; font-size: 14px;">
                      <strong>Critical Alert:</strong> Water Quality Index indicates potentially unsafe conditions detected in your monitoring area.
                    </p>
                    <p style="margin: 0; color: #744210; font-size: 13px; font-style: italic;">
                      Recommended Action: Please use alternative water sources until further notice. Boil water for at least 3 minutes before consumption as a precautionary measure.
                    </p>
                  </div>
                </div>
              </div>
              
              <p style="margin: 20px 0; color: #4a5568; font-size: 16px;">
                Our monitoring system continuously analyzes water quality parameters to ensure your safety and well-being. You will receive alerts similar to the example above when conditions require your attention.
              </p>
              
              <!-- Call to Action -->
              <div style="text-align: center; margin: 32px 0;">
                <p style="margin: 0 0 16px; color: #4a5568; font-size: 16px;">Stay informed. Stay protected.</p>
              </div>
            </div>
            
            <!-- Footer -->
            <div style="background: #f7fafc; padding: 24px 32px; border: 1px solid #e2e8f0; border-top: none; text-align: center;">
              <p style="margin: 0 0 12px; color: #718096; font-size: 14px;">
                This is an automated message from the ${APP_NAME} Water Quality Monitoring System.
              </p>
              <p style="margin: 0 0 16px; color: #718096; font-size: 13px;">
                To manage your subscription preferences or unsubscribe, please log in to your ${APP_NAME} account.
              </p>
              <div style="border-top: 1px solid #e2e8f0; padding-top: 16px; margin-top: 16px;">
                <p style="margin: 0; color: #a0aec0; font-size: 12px;">
                  © 2026 ${APP_NAME}. All rights reserved. | Ensuring Water Safety Through Technology
                </p>
              </div>
            </div>
            
          </div>
        `,
      });
      console.log(`[Email] Alert email sent to ${requestBody.email}`);
    } catch (error) {
      console.error('[Email] Failed to send alert email:', error);
      throw new Error('Failed to send alert email. Please try again.');
    }

    const response: SmsSubscriptionResponse = {
      success: true,
      subscription_id: id,
      requires_verification: false,
      message: `Alert email sent to ${requestBody.email}.`,
    };

    ResponseFormatter.success(res, response, 'Subscription active. Alert email sent.', 201);
  } catch (error) {
    console.error('[Email Subscribe] ERROR:', error);
    console.error('[Email Subscribe] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('[Email Subscribe] Error message:', error instanceof Error ? error.message : String(error));
    ResponseFormatter.error(res, 'INTERNAL_SERVER_ERROR', 'Failed to create subscription. Please try again.', 500);
  }
});

const router = Router();

router.post('/', validationMiddleware(subscribeSchema, 'body'), handler);

export default router;
