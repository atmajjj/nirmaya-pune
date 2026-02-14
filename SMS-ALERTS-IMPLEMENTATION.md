# SMS Alerts Feature - Implementation Complete

## Overview
Complete backend implementation for NIRMAYA water quality SMS alert subscriptions. Users can subscribe to receive SMS alerts about water quality issues at specific locations across India.

## Database Schema

### Migration File
**Location:** `src/database/migrations/0020_add_sms_alert_subscriptions.sql`

**Table:** `sms_alert_subscriptions`

**Fields:**
- `id` (SERIAL PRIMARY KEY) - Subscription ID
- `phone_number` (VARCHAR 15) - User's 10-digit phone (normalized)
- `country_code` (VARCHAR 5) - Default '+91'
- `location_state` (VARCHAR 100) - State name (e.g., "Maharashtra")
- `location_city` (VARCHAR 100) - City name (e.g., "Pune")
- `location_district` (VARCHAR 100) - Optional district
- `alert_types` (TEXT ARRAY) - Array of alert type slugs: `['critical', 'daily', 'contamination', 'policy', 'remediation', 'health']`
- `frequency` (VARCHAR 20) - `'instant'`, `'daily'`, or `'weekly'`
- `language` (VARCHAR 10) - SMS language: `'en'`, `'hi'`, `'mr'`, `'ta'`, `'te'`, `'bn'`, `'gu'`
- `is_verified` (BOOLEAN) - OTP verification status
- `is_active` (BOOLEAN) - Subscription active status
- `verification_code` (VARCHAR 6) - 6-digit OTP stored temporarily
- `verification_sent_at` (TIMESTAMP) - When OTP was sent
- `verification_attempts` (INTEGER) - Failed attempt counter
- `subscribed_at` (TIMESTAMP) - When subscription was activated
- `unsubscribed_at` (TIMESTAMP) - When user unsubscribed
- `last_alert_sent_at` (TIMESTAMP) - Track alert frequency
- Audit fields: `created_by`, `created_at`, `updated_by`, `updated_at`, `is_deleted`, `deleted_by`, `deleted_at`

**Indexes:**
- `phone_number` - Quick lookup by phone
- `location_state, location_city` - Query by location
- `is_active, is_deleted` - Filter active subscriptions
- `is_verified` - Track verification status
- `created_at` - For pagination
- **UNIQUE:** `(phone_number, location_city) WHERE is_deleted=FALSE AND is_active=TRUE` - Prevent duplicates

## Backend Architecture

### Directory Structure
```
src/features/sms-alerts/
├── shared/
│   ├── schema.ts          # Drizzle ORM table definition
│   ├── interface.ts       # TypeScript request/response types
│   ├── queries.ts         # Database CRUD operations
│   └── phone-validator.ts # Phone number utilities
├── services/
│   └── sms.service.ts     # SMS sending (Twilio wrapper)
├── apis/
│   ├── subscribe.ts       # POST /subscribe - Create subscription
│   ├── verify.ts          # POST /verify - Verify OTP
│   ├── unsubscribe.ts     # POST /unsubscribe - Unsubscribe
│   └── locations.ts       # GET /locations - Get available locations
└── index.ts               # Main router registration
```

### Core Files

#### 1. Schema (`src/features/sms-alerts/shared/schema.ts`)
- Drizzle ORM table definition matching database migration
- Type exports: `SmsAlertSubscription`, `NewSmsAlertSubscription`
- Enum exports: `AlertType[]`, `Frequency`, `SmsLanguage`

#### 2. Interfaces (`src/features/sms-alerts/shared/interface.ts`)
- `SmsSubscriptionRequest` - Frontend subscription form data
- `SmsSubscriptionResponse` - Subscribe endpoint response (includes subscription_id, requires_verification)
- `SmsVerifyRequest` - OTP verification request
- `SmsVerifyResponse` - Verification response
- `SmsUnsubscribeRequest` - Unsubscribe request
- `SmsUnsubscribeResponse` - Unsubscribe response
- `SmsLocationsResponse` - List of available locations

#### 3. Database Queries (`src/features/sms-alerts/shared/queries.ts`)
- `createSubscription()` - Insert new subscription with generated OTP
- `findSubscription()` - Find by phone + city
- `findSubscriptionById()` - Find by ID
- `verifyAndActivate()` - Verify OTP (max 3 attempts) and activate
- `deleteSubscription()` - Soft delete subscription
- `findSubscriptionsByLocation()` - Get active subscriptions for a location (for broadcasting alerts)
- `findSubscriptionsByPhone()` - Get all subscriptions for a phone
- `updateLastAlertSent()` - Update tracking for frequency-based sending
- `formatSubscriptionResponse()` - Format for API response
- Util: `generateOtp()` - Generate 6-digit code

#### 4. Phone Validator (`src/features/sms-alerts/shared/phone-validator.ts`)
- `normalizePhoneNumber()` - Convert to 10-digit format
- `isValidIndianPhone()` - Validate format (10 digits, first digit 6-9)
- `toE164Format()` - Convert to +91XXXXXXXXXX (for Twilio)
- `maskPhoneNumber()` - Display format (XXXXX followed by last 4 digits)
- `getPhoneOperator()` - Identify telecom provider (Jio, Airtel, etc.)

#### 5. SMS Service (`src/features/sms-alerts/services/sms.service.ts`)
- Static methods for different SMS types
- `sendOtp(phone, otp, language)` - Send verification code
- `sendWelcomeMessage(phone, location, alertTypes, language)` - Send post-subscription confirmation
- `sendUnsubscribeMessage(phone, location, language)` - Send goodbye message
- `sendCriticalAlert(phone, location, pollutant, language)` - Send critical water quality alert
- Multi-language templates (7 languages) for all message types
- Currently mocks SMS sending (logs to console)
- **To implement Twilio:**
  1. Install: `npm install twilio`
  2. Add env: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`
  3. Uncomment Twilio code in `sendSms()` method
  4. Remove console.log fallback

#### 6. API Endpoints

**POST `/api/sms-alerts/subscribe`**
```json
Request Body:
{
  "phone_number": "9876543210",
  "location": {
    "state": "Maharashtra",
    "city": "Pune",
    "district": "Optional"
  },
  "alert_types": ["critical", "daily"],
  "frequency": "instant",
  "language": "en",
  "consent": true
}

Response (201):
{
  "success": true,
  "subscription_id": 42,
  "requires_verification": true,
  "message": "Verification code sent to XXXXX3210. Please verify within 10 minutes.",
  "phone_number": "XXXXX3210"
}
```

**POST `/api/sms-alerts/verify`**
```json
Request Body:
{
  "phone_number": "9876543210",
  "location_city": "Pune",
  "verification_code": "123456"
}

Response:
{
  "success": true,
  "message": "Subscription verified and activated successfully!",
  "is_active": true
}
```

**POST `/api/sms-alerts/unsubscribe`**
```json
Request Body:
{
  "phone_number": "9876543210",
  "location_city": "Pune"
}

Response:
{
  "success": true,
  "message": "You have been unsubscribed from NIRMAYA Water Quality Alerts."
}
```

**GET `/api/sms-alerts/locations`**
```json
Response:
{
  "success": true,
  "locations": [
    {
      "state": "Maharashtra",
      "cities": ["Pune", "Mumbai", "Nagpur", ...]
    },
    ...
  ],
  "message": "Locations retrieved successfully"
}
```

### Error Handling
All endpoints follow consistent error response format:
```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400
}
```

**Status Codes:**
- 201 Created - Subscription created
- 400 Bad Request - Validation errors
- 404 Not Found - Subscription not found
- 500 Internal Server Error - Server issues

## Frontend Integration

### Frontend Location
The SMS alerts feature is fully implemented in `nirmaya-pune-full/`:

**UI Components:**
- `src/components/landing/SMSAlertSubscription.tsx` - Complete form component
- `src/components/landing/SubscriptionBenefits.tsx` - Benefits sidebar
- Integrated into `src/components/landing/LandingPage.tsx` between Features and TrustedBy sections

**Supporting Files:**
- `src/lib/validations/sms-subscription.ts` - Zod validation schema
- `src/lib/utils/phone-validator.ts` - Frontend phone formatting and validation
- `src/lib/utils/sms-formatter.ts` - Multi-language consent text
- `src/lib/india-locations.ts` - Location database (35 states + 500 cities)
- `src/types/sms-alerts.ts` - TypeScript interfaces
- `src/services/api/smsAlertsService.ts` - API client wrapper

**Form Features:**
- Phone input with live formatting (+91 prefix)
- Searchable location dropdown (cmdk Command component)
- Multi-select checkboxes for 6 alert types
- Radio buttons for frequency (instant/daily/weekly)
- Dropdown for 7 languages
- Consent checkbox
- OTP verification flow (6 digits via InputOTP component)
- Success state with confirmation message
- Toast notifications for errors
- Full Zod validation with React Hook Form

## Implementation Checklist

### ✅ Completed
- [x] Database migration with proper schema
- [x] Drizzle ORM schema definition
- [x] TypeScript interfaces for all request/response types
- [x] Database CRUD operations (queries.ts)
- [x] Phone number validation and formatting utilities
- [x] SMS service with multi-language templates
- [x] Subscribe API endpoint with OTP generation
- [x] Verify API endpoint with OTP validation
- [x] Unsubscribe API endpoint
- [x] Locations API endpoint
- [x] Route registration in server.ts
- [x] Validation middleware for all endpoints
- [x] Error handling and response formatting
- [x] Soft delete implementation
- [x] Audit field tracking
- [x] Index optimization for performance

### ⏳ Pending (Optional for v1)
- [ ] Real Twilio integration (currently mocks SMS)
- [ ] Rate limiting middleware for SMS endpoints
- [ ] SMS alert broadcaster (scheduled job to send alerts to subscriptions)
- [ ] Admin dashboard for managing subscriptions
- [ ] Metrics/analytics for subscription success rates
- [ ] Webhook handling for SMS delivery status
- [ ] Bulk SMS sending optimization
- [ ] SMS template management UI

## Testing

### Quick Test via cURL

**1. Subscribe:**
```bash
curl -X POST http://localhost:8000/api/sms-alerts/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "9876543210",
    "location": {"state": "Maharashtra", "city": "Pune"},
    "alert_types": ["critical", "daily"],
    "frequency": "instant",
    "language": "en",
    "consent": true
  }'
```

**2. Verify (use subscription_id from subscribe response):**
```bash
curl -X POST http://localhost:8000/api/sms-alerts/verify \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "9876543210",
    "location_city": "Pune",
    "verification_code": "123456"
  }'
```

**3. Get Locations:**
```bash
curl http://localhost:8000/api/sms-alerts/locations
```

**4. Unsubscribe:**
```bash
curl -X POST http://localhost:8000/api/sms-alerts/unsubscribe \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "9876543210",
    "location_city": "Pune"
  }'
```

## Production Deployment

### Twilio Setup
1. Create account at https://www.twilio.com
2. Get Account SID and Auth Token
3. Purchase SMS-capable phone number
4. Add to environment variables:
   ```
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_PHONE_NUMBER=+1234567890  # Your Twilio number
   ```
5. Uncomment Twilio code in `sms.service.ts` sendSms() method

### Database Migration
Run migration before deploying:
```bash
npm run migrate
# or manually execute SQL in: src/database/migrations/0020_add_sms_alert_subscriptions.sql
```

### Monitoring
- Monitor OTP failure rates (verification_attempts > 3)
- Track SMS delivery rates via Twilio webhooks
- Alert on high subscription volume
- Monitor database size growth (implement archival if needed)

## Notes

**OTP Settings:**
- 6 digits (0-999999)
- Generated per subscription
- Max 3 verification attempts
- Valid for 10 minutes (client-side enforcement)
- Sent immediately after subscription creation

**Phone Validation:**
- Accepts: 10-digit, +91 prefix, 91 country code
- Validates: Exactly 10 digits, first digit 6-9
- Normalizes to: 10-digit format
- For Twilio: Converts to E.164 (+91XXXXXXXXXX)

**Frequency Control:**
- **Instant:** Send immediately as alerts come in
- **Daily:** Aggregate and send once per day
- **Weekly:** Aggregate and send once per week
- Tracked via `last_alert_sent_at` field

**Multi-Language Support:**
- English, Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati
- All SMS templates translated
- User selects language during subscription
- All subsequent messages in user's chosen language

## Future Enhancements

1. **Alert Broadcaster** - Scheduled job to query subscriptions by location and send alerts
2. **Rate Limiting** - Prevent SMS flooding (max 5 subscriptions per phone per day)
3. **Webhook Handling** - Track SMS delivery status via Twilio webhooks
4. **Admin Dashboard** - View/manage subscriptions, view analytics
5. **Exportable Reports** - Subscription metrics and alert delivery stats
6. **Geolocation Alerts** - Auto-suggest locations based on user's location
7. **Smart Frequency** - AI-based frequency optimization based on alert patterns
8. **Integration with Data Sources** - Automatically trigger SMS alerts on critical data uploads
