# SMS Alerts Feature - Quick Reference

## Overview
Complete waterhole SMS notification system with OTP verification, multi-language support, and Twilio integration ready.

## Files Created (Backend)
```
nirmaya-pune/
├── src/database/migrations/
│   └── 0020_add_sms_alert_subscriptions.sql
├── src/features/sms-alerts/
│   ├── shared/
│   │   ├── schema.ts          (Drizzle ORM definition)
│   │   ├── interface.ts       (TypeScript types)
│   │   ├── queries.ts         (Database operations)
│   │   └── phone-validator.ts (Phone utilities)
│   ├── services/
│   │   └── sms.service.ts     (SMS sending)
│   ├── apis/
│   │   ├── subscribe.ts       (Create subscription + OTP)
│   │   ├── verify.ts          (Verify OTP)
│   │   ├── unsubscribe.ts     (Cancel subscription)
│   │   └── locations.ts       (Get available locations)
│   └── index.ts               (Router registration)
├── src/server.ts              (Updated with route)
├── SMS-ALERTS-IMPLEMENTATION.md
└── SMS-ALERTS-FILES-SUMMARY.md
```

## Files (Frontend - Already Complete)
```
nirmaya-pune-full/
├── src/components/landing/
│   ├── SMSAlertSubscription.tsx     (Form component)
│   ├── SubscriptionBenefits.tsx     (Benefits sidebar)
│   └── LandingPage.tsx              (Integrated)
├── src/lib/
│   ├── validations/sms-subscription.ts
│   ├── utils/phone-validator.ts
│   ├── utils/sms-formatter.ts
│   └── india-locations.ts
├── src/types/sms-alerts.ts
└── src/services/api/smsAlertsService.ts
```

## API Endpoints

### 1. Subscribe (Create Subscription)
```
POST /api/sms-alerts/subscribe
Content-Type: application/json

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
  "data": {
    "success": true,
    "subscription_id": 42,
    "requires_verification": true,
    "message": "Verification code sent to XXXXX3210. Please verify within 10 minutes.",
    "phone_number": "XXXXX3210"
  },
  "message": "Subscription initiated. Check your SMS for verification code."
}
```

### 2. Verify (OTP Validation)
```
POST /api/sms-alerts/verify
Content-Type: application/json

{
  "phone_number": "9876543210",
  "location_city": "Pune",
  "verification_code": "123456"
}

Response (200):
{
  "success": true,
  "data": {
    "success": true,
    "message": "Subscription verified and activated successfully!",
    "is_active": true
  },
  "message": "Verification successful"
}
```

### 3. Unsubscribe
```
POST /api/sms-alerts/unsubscribe
Content-Type: application/json

{
  "phone_number": "9876543210",
  "location_city": "Pune"
}

Response (200):
{
  "success": true,
  "data": {
    "success": true,
    "message": "You have been unsubscribed from NIRMAYA Water Quality Alerts."
  },
  "message": "Unsubscribed successfully"
}
```

### 4. Get Locations
```
GET /api/sms-alerts/locations

Response (200):
{
  "success": true,
  "data": {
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
}
```

## Phone Number Handling

### Input Formats (All Valid)
- `9876543210` - Plain 10 digits
- `+919876543210` - With +91 prefix
- `919876543210` - With country code prefix

### Normalization
- Converts to 10-digit format: `9876543210`
- Validates: Exactly 10 digits, first digit must be 6-9
- Rejects: Less than 10 digits, invalid first digit, non-numeric

### Display
- Masked format: `XXXXX3210` (shows only last 4 digits)
- Twilio format: `+919876543210` (E.164 standard)

## OTP Verification

### Generation
- 6 digits: 0-999999
- Auto-generated on subscription
- Stored in DB temporarily
- Sent via SMS in production

### Verification
- Max 3 failed attempts
- 10-minute validity (client-side)
- Resets on successful verification
- Activates subscription on success

## Languages Supported (7 Total)
- 🇬🇧 English (en)
- 🇮🇳 Hindi (hi)
- 🇮🇳 Marathi (mr)
- 🇮🇳 Tamil (ta)
- 🇮🇳 Telugu (te)
- 🇮🇳 Bengali (bn)
- 🇮🇳 Gujarati (gu)

All SMS templates in multiple languages.

## Alert Types (6 Total)
| Type | Description |
|------|-------------|
| critical | Water quality critical/unsafe |
| daily | Daily summary reports |
| contamination | Specific contaminant alerts |
| policy | Regulatory/policy updates |
| remediation | Cleanup/remediation actions |
| health | Health advisories |

## Frequency Options
| Option | Description |
|--------|-------------|
| instant | Send immediately as alerts arrive |
| daily | Aggregate and send once/day |
| weekly | Aggregate and send once/week |

## Testing
### Local Development
1. Backend runs on `http://localhost:8000`
2. SMS logs to console (mock mode)
3. Can use any 10-digit phone number

### cURL Examples
```bash
# Subscribe
curl -X POST http://localhost:8000/api/sms-alerts/subscribe \
  -H "Content-Type: application/json" \
  -d '{"phone_number":"9876543210","location":{"state":"Maharashtra","city":"Pune"},"alert_types":["critical"],"frequency":"instant","language":"en","consent":true}'

# Get locations
curl http://localhost:8000/api/sms-alerts/locations

# Verify (use actual OTP from DB or console)
curl -X POST http://localhost:8000/api/sms-alerts/verify \
  -H "Content-Type: application/json" \
  -d '{"phone_number":"9876543210","location_city":"Pune","verification_code":"123456"}'

# Unsubscribe
curl -X POST http://localhost:8000/api/sms-alerts/unsubscribe \
  -H "Content-Type: application/json" \
  -d '{"phone_number":"9876543210","location_city":"Pune"}'
```

## Database Schema

### Table: sms_alert_subscriptions
| Field | Type | Notes |
|-------|------|-------|
| id | SERIAL | Primary key |
| phone_number | VARCHAR(15) | 10-digit normalized |
| country_code | VARCHAR(5) | Default: +91 |
| location_state | VARCHAR(100) | State name |
| location_city | VARCHAR(100) | City name |
| location_district | VARCHAR(100) | Optional |
| alert_types | TEXT[] | Array of alert slugs |
| frequency | VARCHAR(20) | instant/daily/weekly |
| language | VARCHAR(10) | Language code |
| is_verified | BOOLEAN | OTP verified? |
| is_active | BOOLEAN | Subscription active? |
| verification_code | VARCHAR(6) | 6-digit OTP |
| verification_sent_at | TIMESTAMP | When OTP sent |
| subscribed_at | TIMESTAMP | When activated |
| last_alert_sent_at | TIMESTAMP | Frequency tracking |
| Audit Fields | Various | created_by, created_at, etc. |

### Indexes
- `phone_number` - Quick lookup
- `location_state, location_city` - Alert broadcasting
- `is_active, is_deleted` - Filter active
- `(phone_number, location_city) UNIQUE` - Prevent duplicates

## Production Setup

### Twilio Integration
1. Sign up: https://www.twilio.com
2. Get credentials:
   - Account SID
   - Auth Token
   - SMS Phone Number
3. Set environment variables:
   ```
   TWILIO_ACCOUNT_SID=ACxxxxxxxxx
   TWILIO_AUTH_TOKEN=...
   TWILIO_PHONE_NUMBER=+1234567890
   ```
4. Update `sms.service.ts`:
   - Uncomment Twilio SDK code
   - Replace mock `sendSms()` method
5. Install Twilio:
   ```bash
   npm install twilio
   ```

### Database Migration
```bash
# Apply migration
npm run migrate

# Or manually execute:
# psql $DATABASE_URL < src/database/migrations/0020_add_sms_alert_subscriptions.sql
```

## Error Codes

| Status | Error | Reason |
|--------|-------|--------|
| 400 | Invalid phone number | Phone format validation failed |
| 400 | At least one alert type | No alert types selected |
| 400 | You must consent | Consent checkbox not checked |
| 400 | Subscription not found | Phone/city not found |
| 400 | Invalid verification code | OTP doesn't match |
| 400 | Too many failed attempts | Exceeded max OTP tries |
| 404 | Subscription not found | Can't unsubscribe non-existent |
| 500 | Server error | Database or SMS service failure |

## Monitoring

### Key Metrics
- **OTP Success Rate** - Failed verification_attempts
- **SMS Volume** - By location, frequency, language
- **Subscription Growth** - New subscriptions/day
- **Churn Rate** - Unsubscribe rate
- **SMS Delivery** - Via Twilio webhooks (future)

### Logs to Watch
- OTP generation/verification attempts
- Phone validation failures
- SMS sending failures
- Database errors
- API validation errors

## Common Issues

### "Invalid phone number"
- Ensure 10 digits
- First digit must be 6-9
- Check no spaces/special chars

### "Subscription not found"
- Verify phone was normalized correctly
- Check location_city spelling
- Ensure subscription wasn't deleted

### "Too many failed attempts"
- Wait before retrying (OTP regeneration)
- Check entered OTP matches DB
- Resend OTP functionality (future)

### SMS Not Sending
- Check Twilio credentials
- Verify phone format is E.164 (+91XXXXXXXXXX)
- Check SMS balance in Twilio account
- Monitor Twilio webhook delivery status

## Future Enhancements

1. **Alert Broadcaster** - Scheduled job to send water quality alerts
2. **Rate Limiting** - Prevent subscription spam
3. **Resend OTP** - Allow user to request new OTP
4. **Admin Dashboard** - View/manage subscriptions
5. **Webhook Handling** - Track SMS delivery status
6. **Bulk SMS** - Optimized sending for broadcasts
7. **Smart Frequency** - AI-based alert optimization
8. **Geolocation** - Auto-detect user's location
9. **Preferences UI** - Update alert preferences after subscription
10. **Unsubscribe Link** - SMS contains unsubscribe link

## Related Documentation
- Full implementation details: `SMS-ALERTS-IMPLEMENTATION.md`
- Files summary: `SMS-ALERTS-FILES-SUMMARY.md`
- Frontend validation: `sms-subscription.ts` Zod schema
- Phone utilities: `phone-validator.ts` (frontend & backend)
