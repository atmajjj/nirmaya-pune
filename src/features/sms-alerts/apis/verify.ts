import { Router, Response } from 'express';
import { z } from 'zod';
import validationMiddleware from '../../../middlewares/validation.middleware';
import { ResponseFormatter } from '../../../utils/responseFormatter';
import { asyncHandler } from '../../../utils/controllerHelpers';
import { findSubscription, verifyAndActivate } from '../shared/queries';
import { SmsVerifyResponse } from '../shared/interface';
import { normalizePhoneNumber, isValidIndianPhone } from '../shared/phone-validator';
import { SmsService } from '../services/sms.service';

const verifySchema = z.object({
  phone_number: z.string().min(10).max(15),
  location_city: z.string().min(2),
  verification_code: z.string().regex(/^\d{6}$/, 'Verification code must be 6 digits'),
});

const handler = asyncHandler(async (req: any, res: Response) => {
  const requestBody = req.body as z.infer<typeof verifySchema>;

  // Validate phone number
  if (!isValidIndianPhone(requestBody.phone_number)) {
    ResponseFormatter.error(res, 'BAD_REQUEST', 'Invalid phone number.', 400);
    return;
  }

  const normalizedPhone = normalizePhoneNumber(requestBody.phone_number);

  try {
    // Find subscription
    const subscription = await findSubscription(normalizedPhone, requestBody.location_city);

    if (!subscription) {
      ResponseFormatter.error(res, 'NOT_FOUND', 'Subscription not found.', 404);
      return;
    }

    // Verify OTP and activate
    const verifyResult = await verifyAndActivate(subscription.id, requestBody.verification_code, req.userId);

    if (!verifyResult.success) {
      ResponseFormatter.error(res, 'BAD_REQUEST', verifyResult.message, 400);
      return;
    }

    // Send welcome message
    const locationStr = `${requestBody.location_city}, ${subscription.location_state}`;
    await SmsService.sendWelcomeMessage(
      normalizedPhone,
      locationStr,
      subscription.alert_types,
      subscription.language
    );

    const response: SmsVerifyResponse = {
      success: true,
      message: 'Subscription verified and activated successfully!',
      is_active: true,
    };

    ResponseFormatter.success(res, response, 'Verification successful');
  } catch (error) {
    console.error('Verification error:', error);
    ResponseFormatter.error(res, 'INTERNAL_SERVER_ERROR', 'Verification failed. Please try again.', 500);
  }
});

const router = Router();

router.post('/', validationMiddleware(verifySchema, 'body'), handler);

export default router;
