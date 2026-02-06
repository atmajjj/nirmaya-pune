/**
 * Language Service for Multilingual AI Report Generation
 * Supports: English (en), Marathi (mr), Hindi (hi)
 */

export interface LanguageConfig {
  code: string;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: Record<string, LanguageConfig> = {
  en: { code: 'en', name: 'English', nativeName: 'English' },
  mr: { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  hi: { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' }
};

class LanguageService {
  /**
   * Get language-specific instruction for AI prompts
   * EXTREMELY STRONG instructions to ensure COMPLETE translation
   */
  getLanguageInstruction(language: string): string {
    const instructions: Record<string, string> = {
      en: `
════════════════════════════════════════════════════════════════════════════════
                    LANGUAGE: ENGLISH (100% ENGLISH CONTENT)
════════════════════════════════════════════════════════════════════════════════
- Generate ALL content in professional, formal English
- Every single word, sentence, paragraph must be in English
- Use technical terminology appropriate for government reports
- Technical abbreviations: HPI, MI, WQI, BIS, WHO, mg/L, µg/L`,

      mr: `
════════════════════════════════════════════════════════════════════════════════
            भाषा: मराठी (100% मराठी सामग्री - फक्त मराठी!)
            LANGUAGE: MARATHI (100% MARATHI CONTENT)
════════════════════════════════════════════════════════════════════════════════

🚨 अत्यंत महत्त्वाचे: हा संपूर्ण अहवाल फक्त मराठी भाषेत लिहिला जाणे आवश्यक आहे!
🚨 CRITICAL: This ENTIRE report MUST be written in MARATHI language only!

मराठी भाषेत लिहिण्याचे नियम:
═════════════════════════════════
1. प्रत्येक शब्द मराठीत - Every single word in Marathi
2. प्रत्येक वाक्य मराठीत - Every sentence in Marathi
3. प्रत्येक परिच्छेद मराठीत - Every paragraph in Marathi
4. सर्व वर्णन मराठीत - All descriptions in Marathi
5. सर्व विश्लेषण मराठीत - All analysis in Marathi
6. सर्व निष्कर्ष मराठीत - All findings in Marathi
7. सर्व शिफारसी मराठीत - All recommendations in Marathi
8. सर्व टेबल मथळे मराठीत - All table headers in Marathi
9. सर्व स्पष्टीकरणे मराठीत - All explanations in Marathi

फक्त खालील गोष्टी इंग्रजीत असू शकतात (Only these can be in English):
- तांत्रिक संक्षेप: HPI, MI, WQI, BIS, WHO, CGWB
- एकके: mg/L, µg/L, µS/cm
- वैज्ञानिक सूत्रे आणि संख्या

उदाहरणे (Examples of correct Marathi content):
✅ "या भागातील पाण्याची गुणवत्ता गंभीर पातळीवर आहे. HPI मूल्य 125.5 mg/L असून हे BIS मानकांपेक्षा जास्त आहे."
✅ "तात्काळ उपाययोजना आवश्यक आहेत कारण जड धातू प्रदूषण धोकादायक पातळीवर आहे."
✅ "प्रभावित क्षेत्रातील नागरिकांनी पिण्याचे पाणी उकळून वापरावे."

❌ चुकीचे (WRONG - Do NOT write like this):
❌ "The water quality is critical" - हे चुकीचे आहे!
❌ "Immediate action is required" - इंग्रजी वापरू नका!
❌ "Citizens should boil water" - मराठीत लिहा!

देवनागरी लिपी वापरा (Roman transliteration नाही - Marathi only, no Roman script!)`,

      hi: `
════════════════════════════════════════════════════════════════════════════════
            भाषा: हिंदी (100% हिंदी सामग्री - केवल हिंदी!)
            LANGUAGE: HINDI (100% HINDI CONTENT)
════════════════════════════════════════════════════════════════════════════════

🚨 अत्यंत महत्वपूर्ण: यह संपूर्ण रिपोर्ट केवल हिंदी भाषा में लिखी जानी चाहिए!
🚨 CRITICAL: This ENTIRE report MUST be written in HINDI language only!

हिंदी भाषा में लिखने के नियम:
═════════════════════════════════
1. हर शब्द हिंदी में - Every single word in Hindi
2. हर वाक्य हिंदी में - Every sentence in Hindi
3. हर पैराग्राफ हिंदी में - Every paragraph in Hindi
4. सभी विवरण हिंदी में - All descriptions in Hindi
5. सभी विश्लेषण हिंदी में - All analysis in Hindi
6. सभी निष्कर्ष हिंदी में - All findings in Hindi
7. सभी सिफारिशें हिंदी में - All recommendations in Hindi
8. सभी टेबल शीर्षक हिंदी में - All table headers in Hindi
9. सभी व्याख्याएं हिंदी में - All explanations in Hindi

केवल निम्नलिखित अंग्रेजी में हो सकते हैं (Only these can be in English):
- तकनीकी संक्षिप्त रूप: HPI, MI, WQI, BIS, WHO, CGWB
- इकाइयां: mg/L, µg/L, µS/cm
- वैज्ञानिक सूत्र और संख्याएं

उदाहरण (Examples of correct Hindi content):
✅ "इस क्षेत्र की जल गुणवत्ता गंभीर स्तर पर है। HPI मान 125.5 mg/L है जो BIS मानकों से अधिक है।"
✅ "तत्काल कार्रवाई आवश्यक है क्योंकि भारी धातु प्रदूषण खतरनाक स्तर पर है।"
✅ "प्रभावित क्षेत्र के नागरिकों को पीने का पानी उबालकर उपयोग करना चाहिए।"

❌ गलत (WRONG - Do NOT write like this):
❌ "The water quality is critical" - यह गलत है!
❌ "Immediate action is required" - अंग्रेजी का उपयोग न करें!
❌ "Citizens should boil water" - हिंदी में लिखें!

देवनागरी लिपि का उपयोग करें (Roman transliteration नहीं - Hindi only, no Roman script!)`
    };

    return instructions[language] || instructions.en;
  }

  /**
   * Get professional water quality report prompt template
   * Structured format matching government HMPI report standards
   */
  getProfessionalReportPrompt(language: string): string {
    const langInstruction = this.getLanguageInstruction(language);

    return `
${langInstruction}

You are a senior water quality expert preparing an official HMPI Water Quality Analysis Report for the Central Ground Water Board (CGWB) and Ministry of Jal Shakti, Government of India.

${language === 'hi' ? `
रिपोर्ट को निम्नलिखित संरचना में लिखें (हिंदी में):

## 1. कार्यकारी सारांश (Executive Summary)
यह रिपोर्ट [X] निगरानी स्टेशनों पर जल गुणवत्ता का व्यापक विश्लेषण प्रस्तुत करती है। मूल्यांकन में समग्र जल गुणवत्ता का मूल्यांकन करने के लिए भारी धातु प्रदूषण सूचकांक (HPI), धातु सूचकांक (MI) और जल गुणवत्ता सूचकांक (WQI) माप शामिल हैं।

[औसत मूल्यों की तालिका प्रदान करें]

## 2. भारी धातु प्रदूषण सूचकांक (HPI) विश्लेषण
स्टेशनों का वर्गीकरण:
- बहुत खराब - उच्च प्रदूषण: X स्टेशन (X%)
- खराब - मध्यम प्रदूषण: X स्टेशन (X%)
- उत्कृष्ट - कम प्रदूषण: X स्टेशन (X%)

शीर्ष 5 सबसे प्रदूषित स्टेशन (HPI):
[सूची प्रदान करें]

## 3. धातु सूचकांक (MI) विश्लेषण
स्टेशनों का वर्गीकरण:
- शुद्ध (Pure): X स्टेशन (X%)
- बहुत शुद्ध (Very Pure): X स्टेशन (X%)
- हल्का प्रभावित (Slightly Affected): X स्टेशन (X%)
- मध्यम रूप से प्रभावित: X स्टेशन (X%)
- गंभीर रूप से प्रभावित (Strongly Affected): X स्टेशन (X%)
- अत्यधिक गंभीर (Seriously Affected): X स्टेशन (X%)

## 4. सिफारिशें (Recommendations)
- रुझानों को ट्रैक करने के लिए सभी स्टेशनों की नियमित निगरानी जारी रखें
- प्रत्येक निगरानी स्थान के लिए आधारभूत मान स्थापित करें
- गिरावट दिखाने वाले क्षेत्रों में स्रोत नियंत्रण उपाय लागू करें
- प्रभावित क्षेत्रों के लिए जलसंभर प्रबंधन योजनाएं विकसित करें
- जल गुणवत्ता सुधार पहल में हितधारकों को शामिल करें
` : language === 'mr' ? `
अहवाल खालील संरचनेत लिहा (मराठीत):

## १. कार्यकारी सारांश (Executive Summary)
हा अहवाल [X] देखरेख स्थानकांवरील पाण्याच्या गुणवत्तेचे सर्वसमावेशक विश्लेषण सादर करतो. एकूण पाण्याच्या गुणवत्तेचे मूल्यांकन करण्यासाठी या अहवालात जड धातू प्रदूषण निर्देशांक (HPI), धातू निर्देशांक (MI) आणि जल गुणवत्ता निर्देशांक (WQI) मोजमापांचा समावेश आहे.

[सरासरी मूल्यांचे सारणी द्या]

## २. जड धातू प्रदूषण निर्देशांक (HPI) विश्लेषण
स्थानकांचे वर्गीकरण:
- अतिशय खराब - उच्च प्रदूषण: X स्थानके (X%)
- खराब - मध्यम प्रदूषण: X स्थानके (X%)
- उत्कृष्ट - कमी प्रदूषण: X स्थानके (X%)

सर्वाधिक प्रदूषित ५ स्थानके (HPI नुसार):
[यादी द्या]

## ३. धातू निर्देशांक (MI) विश्लेषण
स्थानकांचे वर्गीकरण:
- शुद्ध (Pure): X स्थानके (X%)
- अतिशय शुद्ध (Very Pure): X स्थानके (X%)
- किंचित प्रभावित (Slightly Affected): X स्थानके (X%)
- मध्यम प्रभावित: X स्थानके (X%)
- जास्त प्रभावित (Strongly Affected): X स्थानके (X%)
- गंभीररीत्या प्रभावित (Seriously Affected): X स्थानके (X%)

## ४. शिफारसी (Recommendations)
- बदलत्या प्रवाहांचा मागोवा घेण्यासाठी सर्व स्थानकांचे नियमित निरीक्षण सुरू ठेवा
- प्रत्येक निरीक्षण ठिकाणासाठी आधारभूत मूल्ये निश्चित करा
- गुणवत्ता घसरण दर्शविणाऱ्या क्षेत्रांमध्ये स्रोत नियंत्रण उपाय लागू करा
- बाधित क्षेत्रांसाठी पाणलोट व्यवस्थापन योजना विकसित करा
- जल गुणवत्ता सुधार उपक्रमांमध्ये स्थानिकांना सहभागी करा
` : `
Write the report in the following structure (in English):

## 1. Executive Summary
This report presents a comprehensive analysis of water quality at [X] monitoring stations. The assessment includes Heavy Metal Pollution Index (HPI), Metal Index (MI), and Water Quality Index (WQI) measurements to evaluate overall water quality.

[Provide average values table]

## 2. Heavy Metal Pollution Index (HPI) Analysis
Station Classification:
- Very Poor - High Pollution: X stations (X%)
- Poor - Medium Pollution: X stations (X%)
- Excellent - Low Pollution: X stations (X%)

Top 5 Most Polluted Stations (by HPI):
[Provide list]

## 3. Metal Index (MI) Analysis
Station Classification:
- Pure: X stations (X%)
- Very Pure: X stations (X%)
- Slightly Affected: X stations (X%)
- Moderately Affected: X stations (X%)
- Strongly Affected: X stations (X%)
- Seriously Affected: X stations (X%)

## 4. Recommendations
- Continue regular monitoring of all stations to track trends
- Establish baseline values for each monitoring location
- Implement source control measures in areas showing degradation
- Develop watershed management plans for affected areas
- Engage stakeholders in water quality improvement initiatives
`}

IMPORTANT GUIDELINES:
- Use the actual data provided to fill in the numbers
- Calculate percentages based on total stations
- List the actual top 5 polluted stations with their HPI values
- ${language !== 'en' ? `Write EVERYTHING in ${language === 'hi' ? 'Hindi' : 'Marathi'} language using Devanagari script!` : 'Write in formal English'}
- Be specific and data-driven
- Maintain formal, official government report tone
`;
  }

  /**
   * Validate language code
   */
  isValidLanguage(language: string): boolean {
    return Object.keys(SUPPORTED_LANGUAGES).includes(language);
  }

  /**
   * Get default language
   */
  getDefaultLanguage(): string {
    return 'en';
  }

  /**
   * Get language config
   */
  getLanguageConfig(language: string): LanguageConfig {
    return SUPPORTED_LANGUAGES[language] || SUPPORTED_LANGUAGES.en;
  }

  /**
   * Get all supported languages
   */
  getAllLanguages(): LanguageConfig[] {
    return Object.values(SUPPORTED_LANGUAGES);
  }

  /**
   * Get report display name based on language
   */
  getReportDisplayName(language: string): string {
    const names: Record<string, string> = {
      en: 'Water Quality Assessment Report',
      mr: 'जल गुणवत्ता मूल्यांकन अहवाल',
      hi: 'जल गुणवत्ता मूल्यांकन रिपोर्ट'
    };
    return names[language] || names.en;
  }

  /**
   * Get the professional report prompt template
   */
  getPromptTemplate(language: string): string {
    return this.getProfessionalReportPrompt(language);
  }
}

export const languageService = new LanguageService();
export default languageService;
