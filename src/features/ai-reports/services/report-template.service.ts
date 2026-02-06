import { AIInsights, ChartData, DataSummary, WaterQualityData, SupportedLanguage } from '../interfaces/ai-report.interface';

// Official Government of India Ashoka Emblem - Detailed accurate representation
const ASHOKA_EMBLEM = `data:image/svg+xml;base64,${Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260">
  <!-- Background -->
  <rect width="200" height="260" fill="#ffffff"/>
  
  <!-- LION CAPITAL - Top Section -->
  <g transform="translate(100, 85)" fill="#1a1a1a" stroke="#1a1a1a" stroke-width="0.5">
    
    <!-- Center Lion Head (front facing) -->
    <ellipse cx="0" cy="-55" rx="18" ry="14"/>
    <!-- Center lion face details -->
    <circle cx="-6" cy="-58" r="2.5" fill="#fff"/>
    <circle cx="6" cy="-58" r="2.5" fill="#fff"/>
    <circle cx="-6" cy="-58" r="1" fill="#1a1a1a"/>
    <circle cx="6" cy="-58" r="1" fill="#1a1a1a"/>
    <ellipse cx="0" cy="-52" rx="4" ry="2.5"/>
    <!-- Center lion mane -->
    <path d="M-20,-45 Q-25,-55 -20,-68 Q-10,-75 0,-78 Q10,-75 20,-68 Q25,-55 20,-45 Q10,-35 0,-38 Q-10,-35 -20,-45" fill="#1a1a1a"/>
    
    <!-- Left Lion Head (side view) -->
    <ellipse cx="-35" cy="-40" rx="14" ry="12" transform="rotate(-15)"/>
    <!-- Left lion mane -->
    <path d="M-55,-25 Q-65,-35 -60,-50 Q-50,-60 -35,-55 Q-25,-45 -30,-30 Q-40,-20 -55,-25" fill="#1a1a1a"/>
    
    <!-- Right Lion Head (side view) -->
    <ellipse cx="35" cy="-40" rx="14" ry="12" transform="rotate(15)"/>
    <!-- Right lion mane -->
    <path d="M55,-25 Q65,-35 60,-50 Q50,-60 35,-55 Q25,-45 30,-30 Q40,-20 55,-25" fill="#1a1a1a"/>
    
    <!-- Lion Bodies - merged torso -->
    <ellipse cx="0" cy="-20" rx="45" ry="25"/>
    <ellipse cx="-30" cy="-15" rx="20" ry="22"/>
    <ellipse cx="30" cy="-15" rx="20" ry="22"/>
    
    <!-- Front Legs -->
    <rect x="-38" y="0" width="8" height="35" rx="3"/>
    <rect x="-22" y="0" width="8" height="35" rx="3"/>
    <rect x="14" y="0" width="8" height="35" rx="3"/>
    <rect x="30" y="0" width="8" height="35" rx="3"/>
    
    <!-- Paws -->
    <ellipse cx="-34" cy="38" rx="6" ry="4"/>
    <ellipse cx="-18" cy="38" rx="6" ry="4"/>
    <ellipse cx="18" cy="38" rx="6" ry="4"/>
    <ellipse cx="34" cy="38" rx="6" ry="4"/>
  </g>
  
  <!-- ABACUS (Circular platform with wheel) -->
  <g transform="translate(100, 130)">
    <!-- Top rim of abacus -->
    <ellipse cx="0" cy="0" rx="55" ry="12" fill="#1a1a1a"/>
    
    <!-- Abacus body with decorations -->
    <rect x="-55" y="0" width="110" height="20" fill="#1a1a1a"/>
    
    <!-- Dharma Chakra (Ashoka Wheel) - Center -->
    <circle cx="0" cy="10" r="14" fill="#fff" stroke="#1a1a1a" stroke-width="2"/>
    <circle cx="0" cy="10" r="3" fill="#1a1a1a"/>
    <!-- 24 spokes (simplified to 8 main) -->
    <g stroke="#1a1a1a" stroke-width="1.5">
      <line x1="0" y1="-3" x2="0" y2="23"/>
      <line x1="-13" y1="10" x2="13" y2="10"/>
      <line x1="-9" y1="1" x2="9" y2="19"/>
      <line x1="9" y1="1" x2="-9" y2="19"/>
    </g>
    
    <!-- Side decorative elements (horses/bulls) -->
    <ellipse cx="-35" cy="10" rx="8" ry="6" fill="#fff" stroke="#1a1a1a" stroke-width="1"/>
    <ellipse cx="35" cy="10" rx="8" ry="6" fill="#fff" stroke="#1a1a1a" stroke-width="1"/>
    
    <!-- Bottom rim -->
    <ellipse cx="0" cy="20" rx="55" ry="8" fill="#1a1a1a"/>
  </g>
  
  <!-- BASE/BELL CAPITAL -->
  <g transform="translate(100, 155)">
    <!-- Upper bell section -->
    <path d="M-50,0 Q-55,15 -45,30 L45,30 Q55,15 50,0 Z" fill="#1a1a1a"/>
    
    <!-- Decorative lines on bell -->
    <line x1="-45" y1="8" x2="45" y2="8" stroke="#fff" stroke-width="1"/>
    <line x1="-42" y1="15" x2="42" y2="15" stroke="#fff" stroke-width="1"/>
    <line x1="-40" y1="22" x2="40" y2="22" stroke="#fff" stroke-width="1"/>
    
    <!-- Lower base platform -->
    <rect x="-48" y="30" width="96" height="8" fill="#1a1a1a"/>
    
    <!-- Lotus petals (inverted bell base) -->
    <path d="M-45,38 Q-50,50 -40,55 L40,55 Q50,50 45,38 Z" fill="#1a1a1a"/>
    
    <!-- Bottom base -->
    <rect x="-42" y="55" width="84" height="6" fill="#1a1a1a"/>
  </g>
  
  <!-- सत्यमेव जयते (Satyameva Jayate) -->
  <text x="100" y="225" text-anchor="middle" font-size="14" fill="#1a1a1a" font-family="Arial, Mangal, sans-serif" font-weight="bold">सत्यमेव जयते</text>
  
  <!-- Government of India -->
  <text x="100" y="248" text-anchor="middle" font-size="12" fill="#1a1a1a" font-family="Times New Roman, serif" font-weight="bold">Government of India</text>
</svg>
`).toString('base64')}`;

// Ministry of Jal Shakti Logo - combines emblem with ministry text
const MINISTRY_JAL_SHAKTI_LOGO = `data:image/svg+xml;base64,${Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 120">
  <!-- White background -->
  <rect width="500" height="120" fill="#ffffff"/>
  
  <!-- Ashoka Emblem (scaled down) -->
  <g transform="translate(10, 5) scale(0.42)">
    <!-- LION CAPITAL -->
    <g transform="translate(100, 85)" fill="#1a1a1a" stroke="#1a1a1a" stroke-width="0.5">
      <!-- Center Lion Head -->
      <ellipse cx="0" cy="-55" rx="18" ry="14"/>
      <circle cx="-6" cy="-58" r="2.5" fill="#fff"/>
      <circle cx="6" cy="-58" r="2.5" fill="#fff"/>
      <circle cx="-6" cy="-58" r="1" fill="#1a1a1a"/>
      <circle cx="6" cy="-58" r="1" fill="#1a1a1a"/>
      <ellipse cx="0" cy="-52" rx="4" ry="2.5"/>
      <path d="M-20,-45 Q-25,-55 -20,-68 Q-10,-75 0,-78 Q10,-75 20,-68 Q25,-55 20,-45 Q10,-35 0,-38 Q-10,-35 -20,-45" fill="#1a1a1a"/>
      
      <!-- Left Lion -->
      <ellipse cx="-35" cy="-40" rx="14" ry="12" transform="rotate(-15)"/>
      <path d="M-55,-25 Q-65,-35 -60,-50 Q-50,-60 -35,-55 Q-25,-45 -30,-30 Q-40,-20 -55,-25" fill="#1a1a1a"/>
      
      <!-- Right Lion -->
      <ellipse cx="35" cy="-40" rx="14" ry="12" transform="rotate(15)"/>
      <path d="M55,-25 Q65,-35 60,-50 Q50,-60 35,-55 Q25,-45 30,-30 Q40,-20 55,-25" fill="#1a1a1a"/>
      
      <!-- Bodies -->
      <ellipse cx="0" cy="-20" rx="45" ry="25"/>
      <ellipse cx="-30" cy="-15" rx="20" ry="22"/>
      <ellipse cx="30" cy="-15" rx="20" ry="22"/>
      
      <!-- Legs -->
      <rect x="-38" y="0" width="8" height="35" rx="3"/>
      <rect x="-22" y="0" width="8" height="35" rx="3"/>
      <rect x="14" y="0" width="8" height="35" rx="3"/>
      <rect x="30" y="0" width="8" height="35" rx="3"/>
      
      <!-- Paws -->
      <ellipse cx="-34" cy="38" rx="6" ry="4"/>
      <ellipse cx="-18" cy="38" rx="6" ry="4"/>
      <ellipse cx="18" cy="38" rx="6" ry="4"/>
      <ellipse cx="34" cy="38" rx="6" ry="4"/>
    </g>
    
    <!-- ABACUS -->
    <g transform="translate(100, 130)">
      <ellipse cx="0" cy="0" rx="55" ry="12" fill="#1a1a1a"/>
      <rect x="-55" y="0" width="110" height="20" fill="#1a1a1a"/>
      <circle cx="0" cy="10" r="14" fill="#fff" stroke="#1a1a1a" stroke-width="2"/>
      <circle cx="0" cy="10" r="3" fill="#1a1a1a"/>
      <g stroke="#1a1a1a" stroke-width="1.5">
        <line x1="0" y1="-3" x2="0" y2="23"/>
        <line x1="-13" y1="10" x2="13" y2="10"/>
        <line x1="-9" y1="1" x2="9" y2="19"/>
        <line x1="9" y1="1" x2="-9" y2="19"/>
      </g>
      <ellipse cx="-35" cy="10" rx="8" ry="6" fill="#fff" stroke="#1a1a1a" stroke-width="1"/>
      <ellipse cx="35" cy="10" rx="8" ry="6" fill="#fff" stroke="#1a1a1a" stroke-width="1"/>
      <ellipse cx="0" cy="20" rx="55" ry="8" fill="#1a1a1a"/>
    </g>
    
    <!-- BASE -->
    <g transform="translate(100, 155)">
      <path d="M-50,0 Q-55,15 -45,30 L45,30 Q55,15 50,0 Z" fill="#1a1a1a"/>
      <line x1="-45" y1="8" x2="45" y2="8" stroke="#fff" stroke-width="1"/>
      <line x1="-42" y1="15" x2="42" y2="15" stroke="#fff" stroke-width="1"/>
      <line x1="-40" y1="22" x2="40" y2="22" stroke="#fff" stroke-width="1"/>
      <rect x="-48" y="30" width="96" height="8" fill="#1a1a1a"/>
      <path d="M-45,38 Q-50,50 -40,55 L40,55 Q50,50 45,38 Z" fill="#1a1a1a"/>
      <rect x="-42" y="55" width="84" height="6" fill="#1a1a1a"/>
    </g>
    
    <!-- Text under emblem -->
    <text x="100" y="225" text-anchor="middle" font-size="14" fill="#1a1a1a" font-family="Arial, sans-serif" font-weight="bold">सत्यमेव जयते</text>
  </g>
  
  <!-- Government of India Text -->
  <text x="135" y="40" font-size="22" fill="#1a1a1a" font-family="Times New Roman, Georgia, serif" letter-spacing="0.5">Government of India</text>
  
  <!-- Ministry of Jal Shakti Text - Large and Italic -->
  <text x="135" y="78" font-size="34" fill="#1a1a1a" font-family="Times New Roman, Georgia, serif" font-style="italic">Ministry of Jal Shakti</text>
</svg>
`).toString('base64')}`;

// Official CGWB Logo - Central Ground Water Board circular seal (Est. 1954)
// Matching the official green/teal circular emblem design
const CGWB_LOGO = `data:image/svg+xml;base64,${Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <!-- Outer teal/green circle -->
  <circle cx="60" cy="60" r="58" fill="#008080" stroke="#006666" stroke-width="2"/>
  
  <!-- Inner cream/white circle -->
  <circle cx="60" cy="60" r="52" fill="#f5f5dc"/>
  
  <!-- Top text arc - CENTRAL GROUND WATER BOARD -->
  <defs>
    <path id="topTextPath" d="M 18 60 A 42 42 0 0 1 102 60" fill="none"/>
    <path id="bottomTextPath" d="M 18 60 A 42 42 0 0 0 102 60" fill="none"/>
  </defs>
  <text font-size="6" fill="#006666" font-family="Arial, sans-serif" font-weight="bold" letter-spacing="0.5">
    <textPath href="#topTextPath" startOffset="50%" text-anchor="middle">CENTRAL GROUND WATER BOARD</textPath>
  </text>
  
  <!-- Small Ashoka Emblem at top center -->
  <g transform="translate(51, 14) scale(0.18)">
    <ellipse cx="50" cy="42" rx="20" ry="12" fill="#1a1a1a"/>
    <circle cx="30" cy="30" r="8" fill="#1a1a1a"/>
    <circle cx="70" cy="30" r="8" fill="#1a1a1a"/>
    <circle cx="50" cy="22" r="9" fill="#1a1a1a"/>
    <ellipse cx="50" cy="55" rx="18" ry="5" fill="#1a1a1a"/>
  </g>
  
  <!-- 1954 Year Banner - Golden/Yellow ribbon style -->
  <ellipse cx="60" cy="32" rx="18" ry="7" fill="#DAA520"/>
  <text x="60" y="35" text-anchor="middle" font-size="10" fill="#1a1a1a" font-family="Arial, sans-serif" font-weight="bold">1954</text>
  
  <!-- Landscape Scene Inside Circle -->
  <!-- Sky -->
  <rect x="22" y="40" width="76" height="25" fill="#87CEEB"/>
  
  <!-- Sun with rays -->
  <circle cx="82" cy="48" r="7" fill="#FFD700"/>
  <g stroke="#FFD700" stroke-width="1">
    <line x1="82" y1="38" x2="82" y2="40"/>
    <line x1="82" y1="56" x2="82" y2="58"/>
    <line x1="72" y1="48" x2="74" y2="48"/>
    <line x1="90" y1="48" x2="92" y2="48"/>
  </g>
  
  <!-- Green hills/mountains -->
  <polygon points="22,65 35,48 48,65" fill="#228B22"/>
  <polygon points="38,65 52,45 66,65" fill="#2E8B57"/>
  <polygon points="58,65 75,50 98,65" fill="#228B22"/>
  
  <!-- Green ground/field -->
  <rect x="22" y="65" width="76" height="18" fill="#32CD32"/>
  
  <!-- Water body (pond/groundwater) -->
  <ellipse cx="60" cy="75" rx="22" ry="5" fill="#4169E1" opacity="0.7"/>
  
  <!-- Palm trees on sides -->
  <line x1="30" y1="58" x2="30" y2="68" stroke="#8B4513" stroke-width="2"/>
  <ellipse cx="30" cy="55" rx="6" ry="4" fill="#006400"/>
  <ellipse cx="27" cy="57" rx="4" ry="3" fill="#006400"/>
  <ellipse cx="33" cy="57" rx="4" ry="3" fill="#006400"/>
  
  <line x1="90" y1="58" x2="90" y2="68" stroke="#8B4513" stroke-width="2"/>
  <ellipse cx="90" cy="55" rx="6" ry="4" fill="#006400"/>
  <ellipse cx="87" cy="57" rx="4" ry="3" fill="#006400"/>
  <ellipse cx="93" cy="57" rx="4" ry="3" fill="#006400"/>
  
  <!-- Well/Tube well structure in center -->
  <rect x="56" y="62" width="8" height="10" fill="#A0522D"/>
  <rect x="54" y="60" width="12" height="3" fill="#8B4513"/>
  <line x1="60" y1="57" x2="60" y2="60" stroke="#696969" stroke-width="1"/>
  
  <!-- Bottom Hindi text -->
  <text font-size="5.5" fill="#006666" font-family="Arial, sans-serif" font-weight="bold">
    <textPath href="#bottomTextPath" startOffset="50%" text-anchor="middle">केन्द्रीय भूमि जल बोर्ड</textPath>
  </text>
  
  <!-- Decorative inner border -->
  <circle cx="60" cy="60" r="48" fill="none" stroke="#008080" stroke-width="1" stroke-dasharray="2,2"/>
</svg>
`).toString('base64')}`;

class ReportTemplateService {
  /**
   * Get all UI labels in the appropriate language (clean, unified version)
   */
  private getLabels(language: SupportedLanguage): Record<string, string> {
    const labels: Record<SupportedLanguage, Record<string, string>> = {
      en: {
        // Report Title & Meta
        reportTitle: 'HMPI Water Quality Analysis Report',
        reportGenerated: 'Report Generated',
        dataFile: 'Data File',
        totalStationsAnalyzed: 'Total Stations Analyzed',
        
        // Header
        govtOfIndia: 'Government of India',
        ministryOfJalShakti: 'Ministry of Jal Shakti',
        cgwb: 'Central Ground Water Board (CGWB)',
        
        // Section 1: Executive Summary
        executiveSummary: 'Executive Summary',
        executiveSummaryText: 'This report presents a comprehensive analysis of water quality at monitoring stations. The assessment includes Heavy Metal Pollution Index (HPI), Metal Index (MI), and Water Quality Index (WQI) measurements to evaluate overall water quality.',
        averageHPI: 'Average HPI',
        averageMI: 'Average MI',
        averageWQI: 'Average WQI',
        notAvailable: 'N/A',
        
        // Section 2: HPI Analysis
        hpiAnalysis: 'Heavy Metal Pollution Index (HPI) Analysis',
        veryPoorHighPollution: 'Very Poor - High Pollution',
        poorMediumPollution: 'Poor - Medium Pollution',
        excellentLowPollution: 'Excellent - Low Pollution',
        top5PollutedStations: 'Top 5 Most Polluted Stations (by HPI)',
        stations: 'stations',
        
        // Section 3: MI Analysis
        miAnalysis: 'Metal Index (MI) Analysis',
        pure: 'Pure',
        veryPure: 'Very Pure',
        slightlyAffected: 'Slightly Affected',
        moderatelyAffected: 'Moderately Affected',
        stronglyAffected: 'Strongly Affected',
        seriouslyAffected: 'Seriously Affected',
        
        // Section 4: Recommendations
        recommendations: 'Recommendations',
        rec1: 'Continue regular monitoring of all stations to track trends.',
        rec2: 'Establish baseline values for each monitoring location.',
        rec3: 'Implement source control measures in areas showing degradation.',
        rec4: 'Develop watershed management plans for affected areas.',
        rec5: 'Engage stakeholders in water quality improvement initiatives.',
        
        // Footer
        footerText: 'This report was automatically generated by the Nirmaya HMPI System.',
        poweredBy: 'Powered by Nirmaya AI Analytics | In collaboration with Ministry of Jal Shakti & Central Ground Water Board',
        
        // Data Table
        stationId: 'Station ID',
        classification: 'Classification',
        location: 'Location',
      },
      hi: {
        // Report Title & Meta
        reportTitle: 'HMPI जल गुणवत्ता विश्लेषण रिपोर्ट',
        reportGenerated: 'रिपोर्ट जनरेट की गई',
        dataFile: 'डेटा फ़ाइल',
        totalStationsAnalyzed: 'विश्लेषण किए गए कुल स्टेशन',
        
        // Header
        govtOfIndia: 'भारत सरकार',
        ministryOfJalShakti: 'जल शक्ति मंत्रालय',
        cgwb: 'केंद्रीय भूजल बोर्ड (CGWB)',
        
        // Section 1: Executive Summary
        executiveSummary: 'कार्यकारी सारांश (Executive Summary)',
        executiveSummaryText: 'यह रिपोर्ट निगरानी स्टेशनों पर जल गुणवत्ता का व्यापक विश्लेषण प्रस्तुत करती है। मूल्यांकन में समग्र जल गुणवत्ता का मूल्यांकन करने के लिए भारी धातु प्रदूषण सूचकांक (HPI), धातु सूचकांक (MI) और जल गुणवत्ता सूचकांक (WQI) माप शामिल हैं।',
        averageHPI: 'औसत HPI',
        averageMI: 'औसत MI',
        averageWQI: 'औसत WQI',
        notAvailable: 'उपलब्ध नहीं',
        
        // Section 2: HPI Analysis
        hpiAnalysis: 'भारी धातु प्रदूषण सूचकांक (HPI) विश्लेषण',
        veryPoorHighPollution: 'बहुत खराब - उच्च प्रदूषण',
        poorMediumPollution: 'खराब - मध्यम प्रदूषण',
        excellentLowPollution: 'उत्कृष्ट - कम प्रदूषण',
        top5PollutedStations: 'शीर्ष 5 सबसे प्रदूषित स्टेशन (HPI द्वारा)',
        stations: 'स्टेशन',
        
        // Section 3: MI Analysis
        miAnalysis: 'धातु सूचकांक (MI) विश्लेषण',
        pure: 'शुद्ध (Pure)',
        veryPure: 'बहुत शुद्ध (Very Pure)',
        slightlyAffected: 'हल्का प्रभावित (Slightly Affected)',
        moderatelyAffected: 'मध्यम रूप से प्रभावित (Moderately Affected)',
        stronglyAffected: 'गंभीर रूप से प्रभावित (Strongly Affected)',
        seriouslyAffected: 'अत्यधिक गंभीर (Seriously Affected)',
        
        // Section 4: Recommendations
        recommendations: 'सिफारिशें (Recommendations)',
        rec1: 'रुझानों को ट्रैक करने के लिए सभी स्टेशनों की नियमित निगरानी जारी रखें।',
        rec2: 'प्रत्येक निगरानी स्थान के लिए आधारभूत मान स्थापित करें।',
        rec3: 'गिरावट दिखाने वाले क्षेत्रों में स्रोत नियंत्रण उपाय लागू करें।',
        rec4: 'प्रभावित क्षेत्रों के लिए जलसंभर प्रबंधन योजनाएं विकसित करें।',
        rec5: 'जल गुणवत्ता सुधार पहल में हितधारकों को शामिल करें।',
        
        // Footer
        footerText: 'यह रिपोर्ट निर्मया HMPI सिस्टम द्वारा स्वचालित रूप से जनरेट की गई थी।',
        poweredBy: 'निर्मया AI एनालिटिक्स द्वारा संचालित | जल शक्ति मंत्रालय और केंद्रीय भूजल बोर्ड के सहयोग से',
        
        // Data Table
        stationId: 'स्टेशन ID',
        classification: 'वर्गीकरण',
        location: 'स्थान',
      },
      mr: {
        // Report Title & Meta
        reportTitle: 'HMPI जल गुणवत्ता विश्लेषण अहवाल',
        reportGenerated: 'अहवाल तयार केला',
        dataFile: 'डेटा फाइल',
        totalStationsAnalyzed: 'विश्लेषण केलेली एकूण स्थानके',
        
        // Header
        govtOfIndia: 'भारत सरकार',
        ministryOfJalShakti: 'जल शक्ती मंत्रालय',
        cgwb: 'केंद्रीय भूजल मंडळ (CGWB)',
        
        // Section 1: Executive Summary
        executiveSummary: 'कार्यकारी सारांश (Executive Summary)',
        executiveSummaryText: 'हा अहवाल देखरेख स्थानकांवरील पाण्याच्या गुणवत्तेचे सर्वसमावेशक विश्लेषण सादर करतो. एकूण पाण्याच्या गुणवत्तेचे मूल्यांकन करण्यासाठी या अहवालात जड धातू प्रदूषण निर्देशांक (HPI), धातू निर्देशांक (MI) आणि जल गुणवत्ता निर्देशांक (WQI) मोजमापांचा समावेश आहे.',
        averageHPI: 'सरासरी HPI',
        averageMI: 'सरासरी MI',
        averageWQI: 'सरासरी WQI',
        notAvailable: 'उपलब्ध नाही (N/A)',
        
        // Section 2: HPI Analysis
        hpiAnalysis: 'जड धातू प्रदूषण निर्देशांक (HPI) विश्लेषण',
        veryPoorHighPollution: 'अतिशय खराब - उच्च प्रदूषण',
        poorMediumPollution: 'खराब - मध्यम प्रदूषण',
        excellentLowPollution: 'उत्कृष्ट - कमी प्रदूषण',
        top5PollutedStations: 'सर्वाधिक प्रदूषित ५ स्थानके (HPI नुसार)',
        stations: 'स्थानके',
        
        // Section 3: MI Analysis
        miAnalysis: 'धातू निर्देशांक (MI) विश्लेषण',
        pure: 'शुद्ध (Pure)',
        veryPure: 'अतिशय शुद्ध (Very Pure)',
        slightlyAffected: 'किंचित प्रभावित (Slightly Affected)',
        moderatelyAffected: 'मध्यम प्रभावित (Moderately Affected)',
        stronglyAffected: 'जास्त प्रभावित (Strongly Affected)',
        seriouslyAffected: 'गंभीररीत्या प्रभावित (Seriously Affected)',
        
        // Section 4: Recommendations
        recommendations: 'शिफारसी (Recommendations)',
        rec1: 'बदलत्या प्रवाहांचा मागोवा घेण्यासाठी सर्व स्थानकांचे नियमित निरीक्षण सुरू ठेवा.',
        rec2: 'प्रत्येक निरीक्षण ठिकाणासाठी आधारभूत मूल्ये निश्चित करा.',
        rec3: 'गुणवत्ता घसरण दर्शविणाऱ्या क्षेत्रांमध्ये स्रोत नियंत्रण उपाय लागू करा.',
        rec4: 'बाधित क्षेत्रांसाठी पाणलोट व्यवस्थापन योजना विकसित करा.',
        rec5: 'जल गुणवत्ता सुधार उपक्रमांमध्ये स्थानिकांना सहभागी करा.',
        
        // Footer
        footerText: 'हा अहवाल निर्मया HMPI प्रणालीद्वारे आपोआप तयार केला गेला आहे.',
        poweredBy: 'निर्मया AI अॅनालिटिक्स द्वारे संचालित | जल शक्ती मंत्रालय आणि केंद्रीय भूजल मंडळ सहकार्याने',
        
        // Data Table
        stationId: 'स्थानक ID',
        classification: 'वर्गीकरण',
        location: 'स्थान',
      }
    };
    
    return labels[language] || labels.en;
  }

  /**
   * Generate complete HTML report with AI insights and charts
   */
  generateHTML(
    insights: AIInsights,
    charts: ChartData,
    summary: DataSummary,
    data: WaterQualityData[],
    uploadFilename: string,
    language: SupportedLanguage = 'en'
  ): string {
    const generatedDate = new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const reportTitle = this.getReportTitle(language);
    const labels = this.getLabels(language);
    const languageFont = language === 'en' ? "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" : "'Noto Sans Devanagari', 'Segoe UI', Tahoma, sans-serif";

    return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${reportTitle}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap');
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: ${languageFont};
      line-height: 1.6;
      color: #1e293b;
      background: #ffffff;
    }
    
    .page {
      page-break-after: always;
      padding: 40px;
    }
    
    /* Government Header Styling - White background like official letterhead */
    .govt-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 30px;
      background: #ffffff;
      border-bottom: 3px solid #008080;
    }
    
    .ministry-logo {
      height: 85px;
      width: auto;
      object-fit: contain;
    }
    
    .cgwb-logo {
      width: 80px;
      height: 80px;
      object-fit: contain;
    }
    
    .govt-text {
      text-align: center;
      color: #1a3667;
      flex: 1;
      padding: 0 20px;
    }
    
    .govt-text .ministry {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 3px;
    }
    
    .govt-text .dept {
      font-size: 16px;
      font-weight: 700;
      margin-bottom: 2px;
    }
    
    .govt-text .org {
      font-size: 13px;
      font-weight: 600;
      color: #f39c12;
    }
    
    .cover-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: #ffffff;
    }
    
    .cover-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 40px;
      text-align: center;
    }
    
    .cover-emblem {
      width: 80px;
      height: 80px;
      margin-bottom: 20px;
    }
    
    .cover-title {
      font-size: 36px;
      font-weight: bold;
      color: #1a3667;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 2px;
    }
    
    .cover-subtitle {
      font-size: 20px;
      color: #1a5276;
      margin-bottom: 30px;
      font-weight: 500;
    }
    
    .cover-divider {
      width: 200px;
      height: 3px;
      background: linear-gradient(90deg, #1a3667, #f39c12, #1a3667);
      margin: 20px 0;
    }
    
    .cover-info {
      font-size: 14px;
      color: #475569;
      margin-top: 30px;
    }
    
    .cover-info div {
      margin: 8px 0;
    }
    
    .cover-disclaimer {
      font-size: 10px;
      color: #64748b;
      margin-top: 40px;
      padding: 15px;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      max-width: 500px;
      text-align: justify;
    }
    
    .cover-footer {
      background: #1a3667;
      color: white;
      padding: 15px;
      text-align: center;
      font-size: 11px;
    }
    
    h1 {
      color: #1a3667;
      font-size: 28px;
      margin-bottom: 20px;
      border-bottom: 3px solid #1a3667;
      padding-bottom: 10px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    h2 {
      color: #1a5276;
      font-size: 22px;
      margin-top: 25px;
      margin-bottom: 15px;
      border-left: 4px solid #f39c12;
      padding-left: 12px;
    }
    
    h3 {
      color: #334155;
      font-size: 16px;
      margin-top: 18px;
      margin-bottom: 10px;
    }
    
    .report-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 20px;
      background: #f8fafc;
      border-bottom: 2px solid #1a3667;
      margin-bottom: 20px;
    }
    
    .report-header-logos {
      display: flex;
      gap: 15px;
      align-items: center;
    }
    
    .report-header-logo {
      width: 45px;
      height: 45px;
    }
    
    .report-header-title {
      font-size: 14px;
      font-weight: 600;
      color: #1a3667;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 15px;
      margin: 25px 0;
    }
    
    .stat-card {
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border: 2px solid #1a5276;
      border-radius: 8px;
      padding: 18px;
      text-align: center;
    }
    
    .stat-value {
      font-size: 28px;
      font-weight: bold;
      color: #1a3667;
      display: block;
      margin-bottom: 5px;
    }
    
    .stat-label {
      font-size: 12px;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
    }
    
    .summary-box {
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
      border-left: 5px solid #1a5276;
      padding: 20px;
      margin: 20px 0;
      border-radius: 0 8px 8px 0;
    }
    
    .finding-item {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-left: 4px solid #22c55e;
      padding: 15px 15px 15px 20px;
      margin: 10px 0;
      border-radius: 0 6px 6px 0;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    
    .recommendation-item {
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
      border-left: 5px solid #f39c12;
      padding: 15px;
      margin: 10px 0;
      border-radius: 0 6px 6px 0;
    }
    
    .critical-box {
      background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
      border-left: 5px solid #dc2626;
      padding: 15px;
      margin: 20px 0;
      border-radius: 0 6px 6px 0;
    }
    
    .chart-container {
      margin: 25px 0;
      text-align: center;
      page-break-inside: avoid;
      background: #f8fafc;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
    }
    
    .chart-container img {
      max-width: 100%;
      height: auto;
      border-radius: 6px;
    }
    
    .chart-title {
      font-size: 14px;
      font-weight: 600;
      color: #1a3667;
      margin-bottom: 15px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .data-table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
      font-size: 13px;
    }
    
    .data-table th {
      background: linear-gradient(135deg, #1a3667 0%, #1a5276 100%);
      color: white;
      padding: 12px;
      text-align: left;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 11px;
      letter-spacing: 0.5px;
    }
    
    .data-table td {
      padding: 10px 12px;
      border-bottom: 1px solid #e2e8f0;
    }
    
    .data-table tr:nth-child(even) {
      background: #f8fafc;
    }
    
    .data-table tr:hover {
      background: #eff6ff;
    }
    
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    .badge-critical {
      background: #fee2e2;
      color: #dc2626;
    }
    
    .badge-poor {
      background: #fed7aa;
      color: #ea580c;
    }
    
    .badge-moderate {
      background: #fef3c7;
      color: #d97706;
    }
    
    .badge-good {
      background: #d1fae5;
      color: #059669;
    }
    
    .badge-excellent {
      background: #ccfbf1;
      color: #0d9488;
    }
    
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #1a3667;
      text-align: center;
      color: #475569;
      font-size: 11px;
    }
    
    .footer-logos {
      display: flex;
      justify-content: center;
      gap: 30px;
      margin-bottom: 15px;
    }
    
    .footer-logo {
      width: 40px;
      height: 40px;
    }
    
    .scientific-note {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 15px;
      margin: 15px 0;
      font-size: 12px;
      color: #64748b;
      border-radius: 4px;
    }
    
    .methodology-box {
      background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
      border-left: 5px solid #22c55e;
      padding: 15px;
      margin: 15px 0;
      border-radius: 0 6px 6px 0;
    }
    
    .reference-item {
      background: #f8fafc;
      padding: 10px 15px;
      margin: 5px 0;
      border-radius: 4px;
      font-size: 12px;
      border-left: 3px solid #1a5276;
    }
    
    .page-number {
      position: fixed;
      bottom: 20px;
      right: 30px;
      font-size: 10px;
      color: #64748b;
    }
  </style>
</head>
<body>

  <!-- Header with Government Branding - Official style -->
  <div class="govt-header">
    <img src="${MINISTRY_JAL_SHAKTI_LOGO}" alt="Government of India - Ministry of Jal Shakti" class="ministry-logo" />
    <img src="${CGWB_LOGO}" alt="CGWB" class="cgwb-logo" />
  </div>

  <!-- Main Report Content -->
  <div class="page" style="padding-top: 20px;">
    
    <!-- Report Title and Meta -->
    <div style="text-align: center; margin-bottom: 30px;">
      <h1 style="font-size: 28px; color: #1a3667; margin-bottom: 15px; border: none;">${labels.reportTitle}</h1>
      <div style="font-size: 14px; color: #475569;">
        <p><strong>${labels.reportGenerated}:</strong> ${generatedDate}</p>
        <p><strong>${labels.dataFile}:</strong> ${uploadFilename}</p>
        <p><strong>${labels.totalStationsAnalyzed}:</strong> ${summary.totalStations}</p>
      </div>
      <div class="cover-divider" style="margin: 20px auto;"></div>
    </div>

    <!-- Section 1: Executive Summary -->
    <div style="margin-bottom: 30px;">
      <h2 style="color: #1a3667; border-left: 4px solid #f39c12; padding-left: 12px;">1. ${labels.executiveSummary}</h2>
      <p style="margin: 15px 0; line-height: 1.8;">${labels.executiveSummaryText}</p>
      
      <!-- Average Values Table -->
      <table class="data-table" style="max-width: 500px; margin: 20px auto;">
        <thead>
          <tr>
            <th>${labels.averageHPI}</th>
            <th>${labels.averageMI}</th>
            <th>${labels.averageWQI}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="text-align: center; font-weight: bold; font-size: 18px;">${summary.avgHPI !== null ? summary.avgHPI.toFixed(2) : labels.notAvailable}</td>
            <td style="text-align: center; font-weight: bold; font-size: 18px;">${summary.avgMI !== null ? summary.avgMI.toFixed(2) : labels.notAvailable}</td>
            <td style="text-align: center; font-weight: bold; font-size: 18px;">${summary.avgWQI !== null ? summary.avgWQI.toFixed(2) : labels.notAvailable}</td>
          </tr>
        </tbody>
      </table>
      <div class="cover-divider" style="margin: 25px auto;"></div>
    </div>

    <!-- Section 2: HPI Analysis -->
    ${summary.hasHPI ? `
    <div style="margin-bottom: 30px;">
      <h2 style="color: #1a3667; border-left: 4px solid #f39c12; padding-left: 12px;">2. ${labels.hpiAnalysis}</h2>
      
      <ul style="list-style: disc; margin-left: 25px; line-height: 2;">
        <li><strong>${labels.veryPoorHighPollution}:</strong> ${this.countHPICategory(data, 'high')} ${labels.stations} (${((this.countHPICategory(data, 'high') / summary.totalStations) * 100).toFixed(1)}%)</li>
        <li><strong>${labels.poorMediumPollution}:</strong> ${this.countHPICategory(data, 'medium')} ${labels.stations} (${((this.countHPICategory(data, 'medium') / summary.totalStations) * 100).toFixed(1)}%)</li>
        <li><strong>${labels.excellentLowPollution}:</strong> ${this.countHPICategory(data, 'low')} ${labels.stations} (${((this.countHPICategory(data, 'low') / summary.totalStations) * 100).toFixed(1)}%)</li>
      </ul>

      <h3 style="margin-top: 20px; color: #dc2626;">${labels.top5PollutedStations}:</h3>
      <ol style="margin-left: 25px; line-height: 2;">
        ${this.getWorstStations(data, 5).map((station, index) => `
          <li><strong>${station.stationId}</strong> (${Number(station.hpi || 0).toFixed(2)})</li>
        `).join('')}
      </ol>
      <div class="cover-divider" style="margin: 25px auto;"></div>
    </div>
    ` : ''}

    <!-- Section 3: MI Analysis -->
    ${summary.hasMI ? `
    <div style="margin-bottom: 30px;">
      <h2 style="color: #1a3667; border-left: 4px solid #f39c12; padding-left: 12px;">3. ${labels.miAnalysis}</h2>
      
      <ul style="list-style: disc; margin-left: 25px; line-height: 2;">
        <li><strong>${labels.pure}:</strong> ${this.countMICategory(data, 'pure')} ${labels.stations} (${((this.countMICategory(data, 'pure') / summary.totalStations) * 100).toFixed(1)}%)</li>
        <li><strong>${labels.veryPure}:</strong> ${this.countMICategory(data, 'very pure')} ${labels.stations} (${((this.countMICategory(data, 'very pure') / summary.totalStations) * 100).toFixed(1)}%)</li>
        <li><strong>${labels.slightlyAffected}:</strong> ${this.countMICategory(data, 'slightly')} ${labels.stations} (${((this.countMICategory(data, 'slightly') / summary.totalStations) * 100).toFixed(1)}%)</li>
        <li><strong>${labels.moderatelyAffected}:</strong> ${this.countMICategory(data, 'moderately')} ${labels.stations} (${((this.countMICategory(data, 'moderately') / summary.totalStations) * 100).toFixed(1)}%)</li>
        <li><strong>${labels.stronglyAffected}:</strong> ${this.countMICategory(data, 'strongly')} ${labels.stations} (${((this.countMICategory(data, 'strongly') / summary.totalStations) * 100).toFixed(1)}%)</li>
        <li><strong>${labels.seriouslyAffected}:</strong> ${this.countMICategory(data, 'seriously')} ${labels.stations} (${((this.countMICategory(data, 'seriously') / summary.totalStations) * 100).toFixed(1)}%)</li>
      </ul>
      <div class="cover-divider" style="margin: 25px auto;"></div>
    </div>
    ` : ''}

    <!-- Section 4: Recommendations -->
    <div style="margin-bottom: 30px;">
      <h2 style="color: #1a3667; border-left: 4px solid #f39c12; padding-left: 12px;">4. ${labels.recommendations}</h2>
      
      <ul style="list-style: disc; margin-left: 25px; line-height: 2;">
        <li>${labels.rec1}</li>
        <li>${labels.rec2}</li>
        <li>${labels.rec3}</li>
        <li>${labels.rec4}</li>
        <li>${labels.rec5}</li>
      </ul>
      <div class="cover-divider" style="margin: 25px auto;"></div>
    </div>

    <!-- Footer -->
    <div class="footer" style="margin-top: 40px; text-align: center;">
      <p style="font-style: italic; color: #64748b;">${labels.footerText}</p>
      <div class="cover-divider" style="margin: 15px auto;"></div>
      <div class="footer-logos" style="display: flex; justify-content: center; gap: 20px; margin: 15px 0;">
        <img src="${MINISTRY_JAL_SHAKTI_LOGO}" alt="Ministry of Jal Shakti" style="width: 50px; height: 50px;" />
        <img src="${CGWB_LOGO}" alt="CGWB" style="width: 50px; height: 50px;" />
      </div>
      <p style="font-size: 11px; color: #94a3b8;">${labels.poweredBy}</p>
    </div>
  </div>

  <!-- Charts Page (if available) -->
  ${charts.classificationPieChart || charts.hpiMiComparisonChart ? `
  <div class="page">
    <h1 style="text-align: center; color: #1a3667;">📊 Visual Analysis</h1>

    ${charts.classificationPieChart ? `
    <div class="chart-container">
      <img src="${charts.classificationPieChart}" alt="Classification Distribution" style="max-width: 100%;" />
    </div>
    ` : ''}

    ${charts.hpiMiComparisonChart ? `
    <div class="chart-container">
      <img src="${charts.hpiMiComparisonChart}" alt="HPI vs MI" style="max-width: 100%;" />
    </div>
    ` : ''}
  </div>
  ` : ''}

  <!-- Data Appendix -->
  <div class="page">
    <h1 style="color: #1a3667;">📋 Data Appendix - Top 20 Stations</h1>
    
    <table class="data-table">
      <thead>
        <tr>
          <th>${labels.stationId}</th>
          ${summary.hasHPI ? '<th>HPI</th>' : ''}
          ${summary.hasMI ? '<th>MI</th>' : ''}
          ${summary.hasWQI ? '<th>WQI</th>' : ''}
          <th>${labels.classification}</th>
          <th>${labels.location}</th>
        </tr>
      </thead>
      <tbody>
        ${this.getWorstStations(data, 20).map(station => `
          <tr>
            <td><strong>${station.stationId}</strong></td>
            ${summary.hasHPI ? `<td>${Number(station.hpi || 0).toFixed(2)}</td>` : ''}
            ${summary.hasMI ? `<td>${Number(station.mi || 0).toFixed(2)}</td>` : ''}
            ${summary.hasWQI ? `<td>${Number(station.wqi || 0).toFixed(2)}</td>` : ''}
            <td>${this.getBadge(station, summary)}</td>
            <td>${[station.district, station.state].filter(Boolean).join(', ')}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

</body>
</html>
    `.trim();
  }

  /**
   * Count stations by HPI category
   */
  private countHPICategory(data: WaterQualityData[], category: string): number {
    return data.filter(station => {
      const hpi = station.hpi || 0;
      if (category === 'high') return hpi > 75;
      if (category === 'medium') return hpi > 25 && hpi <= 75;
      if (category === 'low') return hpi <= 25;
      return false;
    }).length;
  }

  /**
   * Count stations by MI classification
   */
  private countMICategory(data: WaterQualityData[], category: string): number {
    return data.filter(station => {
      const miClass = (station.miClassification || '').toLowerCase();
      return miClass.includes(category.toLowerCase());
    }).length;
  }

  /**
   * Get worst performing stations
   */
  private getWorstStations(data: WaterQualityData[], count: number): WaterQualityData[] {
    return data
      .sort((a, b) => {
        const scoreA = (a.hpi || 0) + (a.mi || 0) * 30 + (a.wqi || 0);
        const scoreB = (b.hpi || 0) + (b.mi || 0) * 30 + (b.wqi || 0);
        return scoreB - scoreA;
      })
      .slice(0, count);
  }

  /**
   * Get badge HTML for classification
   */
  private getBadge(station: WaterQualityData, summary: DataSummary): string {
    let classification = 'Unknown';
    let badgeClass = '';

    if (summary.hasWQI && station.wqiClassification) {
      classification = station.wqiClassification;
    } else if (summary.hasHPI && station.hpiClassification) {
      classification = station.hpiClassification;
    } else if (summary.hasMI && station.miClassification) {
      classification = station.miClassification;
    }

    const cl = classification.toLowerCase();
    if (cl.includes('unsuitable') || cl.includes('critical') || cl.includes('high')) {
      badgeClass = 'badge-critical';
    } else if (cl.includes('very poor') || cl.includes('seriously')) {
      badgeClass = 'badge-poor';
    } else if (cl.includes('poor') || cl.includes('medium') || cl.includes('strongly') || cl.includes('moderate')) {
      badgeClass = 'badge-moderate';
    } else if (cl.includes('good') || cl.includes('low') || cl.includes('slight')) {
      badgeClass = 'badge-good';
    } else if (cl.includes('excellent') || cl.includes('pure')) {
      badgeClass = 'badge-excellent';
    }

    return `<span class="badge ${badgeClass}">${classification}</span>`;
  }

  /**
   * Get report title based on type and language
   */
  private getReportTitle(language: SupportedLanguage): string {
    const titles: Record<SupportedLanguage, string> = {
      en: 'Water Quality Assessment Report',
      hi: 'जल गुणवत्ता मूल्यांकन रिपोर्ट',
      mr: 'जल गुणवत्ता मूल्यांकन अहवाल'
    };
    return titles[language];
  }
}

export default new ReportTemplateService();
