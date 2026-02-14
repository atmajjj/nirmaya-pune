import { Router, Response } from 'express';
import { z } from 'zod';
import validationMiddleware from '../../../middlewares/validation.middleware';
import { ResponseFormatter } from '../../../utils/responseFormatter';
import { asyncHandler } from '../../../utils/controllerHelpers';
import { findSubscription, deleteSubscription } from '../shared/queries';
import { SmsUnsubscribeResponse } from '../shared/interface';
import { normalizePhoneNumber, isValidIndianPhone } from '../shared/phone-validator';
import { SmsService } from '../services/sms.service';

const unsubscribeSchema = z.object({
  phone_number: z.string().min(10).max(15),
  location_city: z.string().min(2),
});

const handler = asyncHandler(async (req: any, res: Response) => {
  const requestBody = req.body as z.infer<typeof unsubscribeSchema>;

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

    // Soft delete the subscription
    const deleted = await deleteSubscription(subscription.id, req.userId);

    if (!deleted) {
      ResponseFormatter.error(res, 'INTERNAL_SERVER_ERROR', 'Failed to unsubscribe.', 500);
      return;
    }

    // Send unsubscribe confirmation SMS
    const locationStr = `${requestBody.location_city}, ${subscription.location_state}`;
    await SmsService.sendUnsubscribeMessage(normalizedPhone, locationStr, subscription.language);

    const response: SmsUnsubscribeResponse = {
      success: true,
      message: 'You have been unsubscribed from NIRMAYA Water Quality Alerts.',
    };

    ResponseFormatter.success(res, response, 'Unsubscribed successfully');
  } catch (error) {
    console.error('Unsubscribe error:', error);
    ResponseFormatter.error(res, 'INTERNAL_SERVER_ERROR', 'Unsubscribe failed. Please try again.', 500);
  }
});

const router = Router();

router.post('/', validationMiddleware(unsubscribeSchema, 'body'), handler);

export default router;
