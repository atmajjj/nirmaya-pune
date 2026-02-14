import { SmsLanguage, AlertType } from '../shared/schema';

/**
 * SMS service with MSG91 integration
 * MSG91 is an Indian SMS provider perfect for sending SMS to Indian numbers
 * Get started: https://msg91.com
 */

// MSG91 API endpoint
const MSG91_API_URL = 'https://api.msg91.com/apisms/send/batch';

type SmsTemplate = Record<SmsLanguage, string>;

/**
 * SMS templates for different alert types and operations
 */
const OTP_TEMPLATE: SmsTemplate = {
  en: 'Your NIRMAYA Water Quality verification code is: {{OTP}}. Valid for 10 minutes.',
  hi: 'आपका NIRMAYA जल गुणवत्ता सत्यापन कोड है: {{OTP}}। 10 मिनट के लिए मान्य।',
  mr: 'आपला NIRMAYA पाणी गुणवत्ता सत्यापन कोड: {{OTP}}। 10 मिनिटांसाठी वैध.',
  ta: 'உங்கள் NIRMAYA நீர் தரம் சரிபார்ப்பு குறியீடு: {{OTP}}। 10 நிமிடங்களுக்கு செல்லுபடிதாகும்.',
  te: 'మీ NIRMAYA నీటి నాణ్యత ధృవీకరణ కోడ్: {{OTP}}। 10 నిమిషాలకు చెల్లుబాటు.',
  bn: 'আপনার NIRMAYA জল গুণমান যাচাইকরণ কোড: {{OTP}}। 10 মিনিটের জন্য বৈধ।',
  gu: 'તમારો NIRMAYA જલ ગુણવત્તા ચકાસણી કોડ: {{OTP}}। 10 મિનિટ માટે માન્ય.',
};

const WELCOME_TEMPLATE: SmsTemplate = {
  en: 'Welcome to NIRMAYA Water Quality Alerts! You will receive {{ALERT_TYPES}} alerts for {{LOCATION}}. Reply STOP to unsubscribe.',
  hi: 'NIRMAYA जल गुणवत्ता सतर्कता में आपका स्वागत है! आप {{LOCATION}} के लिए {{ALERT_TYPES}} सतर्कताएं प्राप्त करेंगे।',
  mr: 'NIRMAYA पाणी गुणवत्ता सूचना स्वागत! {{LOCATION}} साठी {{ALERT_TYPES}} सूचना मिळतील.',
  ta: 'NIRMAYA நீர் தரம் அறிப்புகளுக்கு வரவேற்கிறோம்! {{LOCATION}} க்கு {{ALERT_TYPES}} அறிப்புகள் பாப்பீர்கள்.',
  te: 'NIRMAYA నీటి నాణ్యత హెచ్చరికలకు స్వాగతం! {{LOCATION}} కోసం {{ALERT_TYPES}} హెచ్చరికలు అందుకుంటారు.',
  bn: 'NIRMAYA জল গুণমান সতর্কতায় স্বাগতম! {{LOCATION}} এর জন্য {{ALERT_TYPES}} সতর্কতা পাবেন।',
  gu: 'NIRMAYA જલ ગુણવત્તા સતર્કતાઓમાં આપનું સ્વાગત! {{LOCATION}} માટે {{ALERT_TYPES}} સતર્કતાઓ મળશે.',
};

const UNSUBSCRIBE_TEMPLATE: SmsTemplate = {
  en: 'You have been unsubscribed from NIRMAYA Water Quality Alerts for {{LOCATION}}. Thank you!',
  hi: 'आप {{LOCATION}} के लिए NIRMAYA जल गुणवत्ता सतर्कता से अनुभव्रमण कर चुके हैं।',
  mr: 'तुम {{LOCATION}} साठी NIRMAYA पाणी गुणवत्ता सूचना मधून बाहेर आहात.',
  ta: 'நீங்கள் {{LOCATION}} க்கான NIRMAYA நீர் தரம் அறிப்புகளிலிருந்து குழுவிலிருந்து நீக்கப்பட்டுள்ளீர்கள்.',
  te: 'మీరు {{LOCATION}} కోసం NIRMAYA నీటి నాణ్యత హెచ్చరికల నుండి అన్‌సబ్‌స్క్రైబ్ చేయబడ్డారు.',
  bn: 'আপনি {{LOCATION}} এর জন্য NIRMAYA জল গুণমান সতর্কতা থেকে আনসাবস্ক্রাইব করেছেন।',
  gu: 'તમે {{LOCATION}} માટે NIRMAYA જલ ગુણવત્તા સતર્કતાઓમાંથી અનસબસ્ક્રાઇબ કર્યા છો.',
};

const ALERT_CRITICAL_TEMPLATE: SmsTemplate = {
  en: '🚨 CRITICAL: {{LOCATION}} water quality critical. {{POLLUTANT}} exceeds safe limits. Action required immediately.',
  hi: '🚨 गंभीर: {{LOCATION}} में जल गुणवत्ता गंभीर है। {{POLLUTANT}} सुरक्षित सीमा से अधिक है।',
  mr: '🚨 गंभीर: {{LOCATION}} पाणी गुणवत्ता गंभीर आहे। {{POLLUTANT}} सुरक्षित मर्यादा ओलांडले।',
  ta: '🚨 முக்கியம்: {{LOCATION}} நீர் தரம் முக்கியமாக உள்ளது। {{POLLUTANT}} பாதுகாப்பு வரம்பை விட அதிகம்.',
  te: '🚨 క్రిటికల్: {{LOCATION}} నీటి నాణ్యత క్రిటికల్‌గా ఉంది. {{POLLUTANT}} సురక్షిత పరిమితులను మించిపోయింది.',
  bn: '🚨 গুরুতর: {{LOCATION}} জলের গুণমান গুরুতর। {{POLLUTANT}} নিরাপদ সীমা অতিক্রম করেছে।',
  gu: '🚨 મહત્વપૂર્ણ: {{LOCATION}} જલ ગુણવત્તા મહત્વપૂર્ણ છે. {{POLLUTANT}} સુરક્ષિત મર્યાદા પાર કરે છે.',
};

/**
 * SMS Service - Handles SMS sending via Twilio or mock
 */
export class SmsService {
  /**
   * Send OTP verification code
   */
  static async sendOtp(phoneNumber: string, otp: string, language: SmsLanguage = 'en'): Promise<boolean> {
    try {
      const message = this.formatMessage(OTP_TEMPLATE[language], { OTP: otp });
      return await this.sendSms(phoneNumber, message);
    } catch (error) {
      console.error('Failed to send OTP:', error);
      return false;
    }
  }

  /**
   * Send welcome message after successful subscription
   */
  static async sendWelcomeMessage(
    phoneNumber: string,
    location: string,
    alertTypes: AlertType[],
    language: SmsLanguage = 'en'
  ): Promise<boolean> {
    try {
      const alertTypeLabels = this.getAlertTypeLabels(alertTypes, language);
      const message = this.formatMessage(WELCOME_TEMPLATE[language], {
        LOCATION: location,
        ALERT_TYPES: alertTypeLabels,
      });
      return await this.sendSms(phoneNumber, message);
    } catch (error) {
      console.error('Failed to send welcome message:', error);
      return false;
    }
  }

  /**
   * Send unsubscribe confirmation
   */
  static async sendUnsubscribeMessage(
    phoneNumber: string,
    location: string,
    language: SmsLanguage = 'en'
  ): Promise<boolean> {
    try {
      const message = this.formatMessage(UNSUBSCRIBE_TEMPLATE[language], {
        LOCATION: location,
      });
      return await this.sendSms(phoneNumber, message);
    } catch (error) {
      console.error('Failed to send unsubscribe message:', error);
      return false;
    }
  }

  /**
   * Send critical water quality alert
   */
  static async sendCriticalAlert(
    phoneNumber: string,
    location: string,
    pollutant: string,
    language: SmsLanguage = 'en'
  ): Promise<boolean> {
    try {
      const message = this.formatMessage(ALERT_CRITICAL_TEMPLATE[language], {
        LOCATION: location,
        POLLUTANT: pollutant,
      });
      return await this.sendSms(phoneNumber, message);
    } catch (error) {
      console.error('Failed to send critical alert:', error);
      return false;
    }
  }

  /**
   * Internal: Send SMS via MSG91 API
   */
  private static async sendSms(phoneNumber: string, message: string): Promise<boolean> {
    try {
      // Check if MSG91 is configured
      if (!process.env.MSG91_AUTH_KEY) {
        console.warn('[SMS] MSG91 not configured. Message logged instead:');
        console.log(`[SMS] To ${phoneNumber}: ${message}`);
        return true; // Return true in dev mode
      }

      // Validate sender ID
      if (!process.env.MSG91_SENDER_ID) {
        throw new Error('MSG91_SENDER_ID not configured in environment variables');
      }

      // Format phone number - remove +91 if present, MSG91 expects 10-digit or with country code
      let formattedPhone = phoneNumber.replace(/^\+91/, ''); // Remove +91 if present
      if (!formattedPhone.startsWith('+')) {
        formattedPhone = '+91' + formattedPhone; // Add +91 for Indian numbers
      }

      // Send SMS via MSG91 API
      const response = await fetch(MSG91_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          authkey: process.env.MSG91_AUTH_KEY,
          mobiles: formattedPhone,
          message: message,
          sender: process.env.MSG91_SENDER_ID,
          route: process.env.MSG91_ROUTE || '4', // 4 = Transactional SMS
        }),
      });

      const result = await response.json() as { type?: string; message?: string };

      if (response.ok && result.type === 'success') {
        console.log(`[SMS] Sent successfully to ${formattedPhone}`);
        return true;
      } else {
        console.error('[SMS] Failed:', result.message || 'Unknown error');
        return false;
      }
    } catch (error) {
      console.error('SMS sending failed:', error);
      throw new Error('SMS service unavailable');
    }
  }

  /**
   * Format message template with variables
   */
  private static formatMessage(template: string, variables: Record<string, string>): string {
    let message = template;
    Object.entries(variables).forEach(([key, value]) => {
      message = message.replace(`{{${key}}}`, value);
    });
    return message;
  }

  /**
   * Get human-readable alert type labels for SMS
   */
  private static getAlertTypeLabels(alertTypes: AlertType[], language: SmsLanguage): string {
    const labels: Record<AlertType, Record<SmsLanguage, string>> = {
      critical: {
        en: 'Critical',
        hi: 'गंभीर',
        mr: 'आवश्यक',
        ta: 'முக்கியம்',
        te: 'క్రిటికల్',
        bn: 'গুরুতর',
        gu: 'મહત્વપૂર્ણ',
      },
      daily: {
        en: 'Daily',
        hi: 'दैनिक',
        mr: 'दैनिक',
        ta: 'தினசரி',
        te: 'రోజువారీ',
        bn: 'দৈনিক',
        gu: 'દૈનિક',
      },
      contamination: {
        en: 'Contamination',
        hi: 'संदूषण',
        mr: 'प्रदूषण',
        ta: 'மாசுபடுதல்',
        te: 'కలుషితం',
        bn: 'দূষণ',
        gu: 'દૂષણ',
      },
      policy: {
        en: 'Policy Updates',
        hi: 'नीति अद्यतन',
        mr: 'धोरण अद्यतन',
        ta: 'கொள்கை புதுப்பிப்புகள்',
        te: 'విధానం నవీకరణలు',
        bn: 'নীতি আপডেট',
        gu: 'નીતિ અપડેટ્સ',
      },
      remediation: {
        en: 'Remediation',
        hi: 'सुधार',
        mr: 'सुधार',
        ta: 'தீர்ப்பு',
        te: 'నిరాకరణ',
        bn: 'প্রতিকার',
        gu: 'સુધાર',
      },
      health: {
        en: 'Health Advisories',
        hi: 'स्वास्थ्य सलाह',
        mr: 'आरोग्य सूचना',
        ta: 'சுகाதார ஆலோசனை',
        te: 'ఆరోగ్య సలహాలు',
        bn: 'স্বাস্থ্য পরামর্শ',
        gu: 'આરોગ્ય સલાહ',
      },
    };

    return alertTypes
      .map(type => labels[type][language])
      .join(', ');
  }
}
