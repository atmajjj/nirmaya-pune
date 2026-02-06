import { GoogleGenerativeAI } from '@google/generative-ai';
import { DataSummary, WaterQualityData, AIInsights, SupportedLanguage } from '../interfaces/ai-report.interface';
import { logger } from '../../../utils/logger';
import { languageService } from './language.service';

class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      logger.error('GEMINI_API_KEY is not configured in environment variables');
      throw new Error('GEMINI_API_KEY is not configured. Please add it to your environment variables.');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
    // Using gemini-2.0-flash - has higher daily quota than 2.5-flash (50 vs 20 per day)
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    logger.info('Gemini service initialized successfully');
  }

  /**
   * Generate AI-powered insights from water quality data
   */
  async generateInsights(
    data: WaterQualityData[],
    summary: DataSummary
  ): Promise<AIInsights> {
    try {
      logger.info('Generating AI insights using Gemini Pro');

      // Prepare data context for AI
      const dataContext = this.prepareDataContext(data, summary);

      // Generate executive summary
      const executiveSummary = await this.generateExecutiveSummary(dataContext);

      // Generate key findings
      const keyFindings = await this.generateKeyFindings(dataContext);

      // Generate geographical analysis
      const geographicalAnalysis = await this.generateGeographicalAnalysis(dataContext);

      // Identify critical stations
      const criticalStations = this.identifyCriticalStations(data);

      // Generate recommendations
      const recommendations = await this.generateRecommendations(dataContext, criticalStations);

      // Generate temporal trends if multiple years
      const temporalTrends = summary.years.length > 1
        ? await this.generateTemporalTrends(dataContext)
        : undefined;

      return {
        executiveSummary,
        keyFindings,
        geographicalAnalysis,
        criticalStations,
        recommendations,
        temporalTrends,
      };
    } catch (error: any) {
      logger.error('Error generating AI insights:', error);
      throw new Error(`Failed to generate AI insights: ${error.message}`);
    }
  }

  /**
   * Generate professional multilingual AI report
   * Supports: English (en), Marathi (mr), Hindi (hi)
   */
  async generateProfessionalInsights(
    data: WaterQualityData[],
    summary: DataSummary,
    language: SupportedLanguage = 'en'
  ): Promise<AIInsights> {
    try {
      // Validate language
      if (!languageService.isValidLanguage(language)) {
        logger.warn(`Invalid language ${language}, defaulting to English`);
        language = 'en';
      }

      const languageConfig = languageService.getLanguageConfig(language);
      logger.info(`Generating professional report in ${languageConfig.name} (${languageConfig.nativeName})`);

      // Prepare data context
      const dataContext = this.prepareDataContext(data, summary);

      // Get professional report prompt template
      const promptTemplate = languageService.getPromptTemplate(language);

      // Language-specific final instruction
      const languageFinalInstruction = language === 'hi' 
        ? `
🚨 महत्वपूर्ण: यह संपूर्ण रिपोर्ट हिंदी भाषा में लिखें!
- हर वाक्य हिंदी में होना चाहिए
- सभी विवरण, निष्कर्ष, और सिफारिशें हिंदी में
- केवल तकनीकी संक्षेप (HPI, WQI, BIS) अंग्रेजी में रखें
- अंग्रेजी वाक्य लिखना मना है!`
        : language === 'mr'
        ? `
🚨 महत्त्वाचे: हा संपूर्ण अहवाल मराठी भाषेत लिहा!
- प्रत्येक वाक्य मराठीत असणे आवश्यक आहे
- सर्व वर्णन, निष्कर्ष आणि शिफारसी मराठीत
- फक्त तांत्रिक संक्षेप (HPI, WQI, BIS) इंग्रजीत ठेवा
- इंग्रजी वाक्य लिहिणे बंदी आहे!`
        : '';

      // Generate comprehensive report using single prompt for consistency
      const fullReportPrompt = `
${promptTemplate}

WATER QUALITY DATA CONTEXT:
${dataContext}

ADDITIONAL DATA POINTS:
- Total Monitoring Stations: ${summary.totalStations}
- Critical Stations: ${summary.criticalStations} (${((summary.criticalStations / summary.totalStations) * 100).toFixed(1)}%)
- Safe/Excellent Stations: ${summary.excellentStations} (${((summary.excellentStations / summary.totalStations) * 100).toFixed(1)}%)
- Average HPI: ${summary.avgHPI?.toFixed(2) || 'N/A'}
- Average MI: ${summary.avgMI?.toFixed(2) || 'N/A'}
- Average WQI: ${summary.avgWQI?.toFixed(2) || 'N/A'}
- Geographic Coverage: ${summary.states.length} states, ${summary.districts.length} districts
- Time Period: ${summary.years.join(', ') || 'Current'}

Generate a complete, well-structured professional government report following the template above.
Use Markdown formatting with proper headings (##, ###), bullet points, and emphasis.
${languageFinalInstruction}
      `.trim();

      const result = await this.model.generateContent(fullReportPrompt);
      const response = await result.response;
      const fullReport = response.text();

      // Parse the full report into sections
      const insights = this.parseReportIntoInsights(fullReport, data, summary, language);

      logger.info(`Professional report generated successfully in ${language}`);
      return insights;

    } catch (error: any) {
      logger.error(`Error generating professional report in ${language}:`, error);
      
      // Fallback to English report
      if (language !== 'en') {
        logger.warn('Falling back to English report');
        return this.generateInsights(data, summary);
      }
      
      throw new Error(`Failed to generate AI report: ${error.message}`);
    }
  }

  /**
   * Parse full report text into structured AIInsights
   */
  private parseReportIntoInsights(
    fullReport: string,
    data: WaterQualityData[],
    summary: DataSummary,
    language: string
  ): AIInsights {
    // Extract executive summary (first major section or first 2-3 paragraphs)
    const executiveSummary = this.extractSection(fullReport, 
      ['Executive Summary', 'Overall Safety Status', 'कार्यकारी सारांश', 'सारांश', 'एक्जीक्यूटिव सारांश'],
      300
    ) || fullReport.substring(0, 500);

    // Extract key findings
    const keyFindings = this.extractListItems(fullReport, 
      ['Key Findings', 'What This Means', 'मुख्य निष्कर्ष', 'प्रमुख निष्कर्ष', 'महत्वाचे निष्कर्ष', 'DETAILED FINDINGS'],
      7
    );

    // Extract geographical analysis
    const geographicalAnalysis = this.extractSection(fullReport,
      ['Geographic', 'Geographical', 'Spatial', 'भौगोलिक', 'भूगोलिक'],
      200
    ) || '';

    // Get critical stations from data
    const criticalStations = this.identifyCriticalStations(data);

    // Extract recommendations
    const recommendations = this.extractListItems(fullReport,
      ['Recommendation', 'Action', 'शिफारस', 'सिफारिश', 'अनुशंसा', 'कृती'],
      10
    );

    // Extract temporal trends if available
    const temporalTrends = this.extractSection(fullReport,
      ['Trend', 'Temporal', 'ट्रेंड', 'प्रवृत्ति', 'कल'],
      150
    );

    return {
      executiveSummary: executiveSummary.trim(),
      keyFindings: keyFindings.length > 0 ? keyFindings : this.getDefaultFindings(summary, language),
      geographicalAnalysis: geographicalAnalysis.trim(),
      criticalStations,
      recommendations: recommendations.length > 0 ? recommendations : this.getDefaultRecommendations(language),
      temporalTrends: temporalTrends?.trim(),
    };
  }

  /**
   * Extract a section from the report by heading keywords
   */
  private extractSection(text: string, headingKeywords: string[], maxLength: number): string | undefined {
    for (const keyword of headingKeywords) {
      const regex = new RegExp(`(?:^|\\n)#+?\\s*[^\\n]*${keyword}[^\\n]*\\n([\\s\\S]*?)(?=\\n#+|$)`, 'i');
      const match = text.match(regex);
      if (match && match[1]) {
        const content = match[1].trim();
        return content.length > maxLength ? content.substring(0, maxLength) + '...' : content;
      }
    }
    return undefined;
  }

  /**
   * Extract list items from a section
   */
  private extractListItems(text: string, headingKeywords: string[], maxItems: number): string[] {
    const section = this.extractSection(text, headingKeywords, 2000);
    if (!section) return [];

    // Match bullet points or numbered items
    const items = section
      .split('\n')
      .filter(line => line.match(/^[\s]*[-•*]\s+.+|^[\s]*\d+[.)]\s+.+/))
      .map(line => line.replace(/^[\s]*[-•*\d.)\s]+/, '').trim())
      .filter(item => item.length > 10);

    return items.slice(0, maxItems);
  }

  /**
   * Get default findings if extraction fails
   */
  private getDefaultFindings(summary: DataSummary, language: string): string[] {
    const findings: Record<string, string[]> = {
      en: [
        `${summary.criticalStations} of ${summary.totalStations} stations show critical pollution levels`,
        `Average HPI: ${summary.avgHPI?.toFixed(2) || 'N/A'} - indicates ${(summary.avgHPI || 0) > 100 ? 'critical' : 'moderate'} heavy metal contamination`,
        `${summary.excellentStations} stations meet excellent water quality standards`,
        `Geographic coverage spans ${summary.states.length} states and ${summary.districts.length} districts`
      ],
      mr: [
        `${summary.totalStations} पैकी ${summary.criticalStations} स्टेशन्स गंभीर प्रदूषण पातळी दर्शवतात`,
        `सरासरी HPI: ${summary.avgHPI?.toFixed(2) || 'N/A'} - जड धातू प्रदूषण दर्शवते`,
        `${summary.excellentStations} स्टेशन्स उत्कृष्ट पाणी गुणवत्ता मानकांची पूर्तता करतात`,
        `भौगोलिक व्याप्ती ${summary.states.length} राज्ये आणि ${summary.districts.length} जिल्हे`
      ],
      hi: [
        `${summary.totalStations} में से ${summary.criticalStations} स्टेशनों में गंभीर प्रदूषण स्तर है`,
        `औसत HPI: ${summary.avgHPI?.toFixed(2) || 'N/A'} - भारी धातु प्रदूषण इंगित करता है`,
        `${summary.excellentStations} स्टेशन उत्कृष्ट जल गुणवत्ता मानकों को पूरा करते हैं`,
        `भौगोलिक कवरेज ${summary.states.length} राज्यों और ${summary.districts.length} जिलों में फैला है`
      ]
    };

    return findings[language] || findings.en;
  }

  /**
   * Get default recommendations if extraction fails
   */
  private getDefaultRecommendations(language: string): string[] {
    const recs: Record<string, string[]> = {
      en: [
        'Implement immediate water treatment protocols for critical stations with HPI > 100',
        'Conduct detailed source analysis to identify contamination origins',
        'Establish continuous real-time monitoring at high-risk locations',
        'Allocate emergency budget for infrastructure upgrades',
        'Issue public health advisory for affected zones',
        'Strengthen regulatory compliance and testing frequency',
        'Use water purifiers for drinking water in affected areas',
        'Report unusual water quality to concerned authorities'
      ],
      mr: [
        'HPI > 100 असलेल्या गंभीर स्टेशन्ससाठी तात्काळ जल उपचार प्रोटोकॉल लागू करा',
        'प्रदूषण स्रोत ओळखण्यासाठी तपशीलवार स्रोत विश्लेषण करा',
        'उच्च-जोखीम ठिकाणी सतत रिअल-टाइम निरीक्षण स्थापित करा',
        'पायाभूत सुविधा अपग्रेडसाठी आपत्कालीन बजेट वाटप करा',
        'प्रभावित क्षेत्रांसाठी सार्वजनिक आरोग्य सल्ला जारी करा',
        'नियामक अनुपालन आणि चाचणी वारंवारता मजबूत करा',
        'प्रभावित भागात पिण्याच्या पाण्यासाठी वॉटर प्युरिफायर वापरा'
      ],
      hi: [
        'HPI > 100 वाले गंभीर स्टेशनों के लिए तत्काल जल उपचार प्रोटोकॉल लागू करें',
        'प्रदूषण स्रोतों की पहचान के लिए विस्तृत स्रोत विश्लेषण करें',
        'उच्च जोखिम वाले स्थानों पर निरंतर रीयल-टाइम निगरानी स्थापित करें',
        'बुनियादी ढांचे के उन्नयन के लिए आपातकालीन बजट आवंटित करें',
        'प्रभावित क्षेत्रों के लिए सार्वजनिक स्वास्थ्य सलाह जारी करें',
        'नियामक अनुपालन और परीक्षण आवृत्ति को मजबूत करें',
        'प्रभावित क्षेत्रों में पीने के पानी के लिए वॉटर प्यूरीफायर का उपयोग करें'
      ]
    };
    return recs[language] || recs.en;
  }

  /**
   * Prepare data context for AI prompts
   */
  private prepareDataContext(data: WaterQualityData[], summary: DataSummary): string {
    const context = `
Water Quality Analysis Dataset:
- Total Monitoring Stations: ${summary.totalStations}
- Geographic Coverage: ${summary.states.length} states, ${summary.districts.length} districts
- Time Period: ${summary.years.join(', ')}

Pollution Indices Analyzed:
${summary.hasHPI ? `- Heavy Metal Pollution Index (HPI): Average ${summary.avgHPI?.toFixed(2) || 'N/A'}` : ''}
${summary.hasMI ? `- Metal Index (MI): Average ${summary.avgMI?.toFixed(2) || 'N/A'}` : ''}
${summary.hasWQI ? `- Water Quality Index (WQI): Average ${summary.avgWQI?.toFixed(2) || 'N/A'}` : ''}

Station Status:
- Critical/Unsafe Stations: ${summary.criticalStations} (${((summary.criticalStations / summary.totalStations) * 100).toFixed(1)}%)
- Excellent/Safe Stations: ${summary.excellentStations} (${((summary.excellentStations / summary.totalStations) * 100).toFixed(1)}%)

Geographic Distribution:
- States: ${summary.states.join(', ')}
- Districts: ${summary.districts.slice(0, 10).join(', ')}${summary.districts.length > 10 ? '...' : ''}

Sample Station Data (worst performing):
${this.getWorstStations(data, 5).map(s => 
  `  - ${s.stationId}: ${s.hpi ? `HPI ${Number(s.hpi).toFixed(2)}` : ''}${s.mi ? ` MI ${Number(s.mi).toFixed(2)}` : ''}${s.wqi ? ` WQI ${Number(s.wqi).toFixed(2)}` : ''}`
).join('\n')}
    `.trim();

    return context;
  }

  /**
   * Generate executive summary
   */
  private async generateExecutiveSummary(dataContext: string): Promise<string> {
    const prompt = `
Based on the following water quality analysis data, generate a concise executive summary (100-150 words) highlighting the overall water quality status, major concerns, and immediate actions needed.

${dataContext}

Guidelines:
- Focus on key metrics and overall water quality status
- Highlight percentage of critical vs safe stations
- Mention major pollution sources if evident
- Keep it factual and actionable
- Use professional, scientific language
    `.trim();

    const result = await this.model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  }

  /**
   * Generate key findings
   */
  private async generateKeyFindings(dataContext: string): Promise<string[]> {
    const prompt = `
Based on the following water quality data, identify 5-7 key findings. Each finding should be a single, impactful statement.

${dataContext}

Guidelines:
- Focus on significant patterns, trends, or anomalies
- Include specific numbers and percentages
- Highlight critical pollution levels
- Mention geographic patterns if relevant
- Keep each finding to 1-2 sentences

Return ONLY the findings as a numbered list (1., 2., 3., etc.), one per line.
    `.trim();

    const result = await this.model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse numbered list
    const findings = text
      .split('\n')
      .filter((line: string) => line.match(/^\d+\./))
      .map((line: string) => line.replace(/^\d+\.\s*/, '').trim())
      .filter(Boolean);

    return findings.slice(0, 7);
  }

  /**
   * Generate geographical analysis
   */
  private async generateGeographicalAnalysis(dataContext: string): Promise<string> {
    const prompt = `
Based on the water quality data, provide a geographical analysis (80-120 words) identifying:
- Which states/districts have the most severe pollution
- Geographic patterns or hotspots
- Regional variations in water quality
- Potential reasons for geographic differences

${dataContext}

Keep it concise and data-driven.
    `.trim();

    const result = await this.model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  }

  /**
   * Generate recommendations
   */
  private async generateRecommendations(dataContext: string, criticalStations: string[]): Promise<string[]> {
    const prompt = `
Based on the water quality analysis and these critical stations: ${criticalStations.slice(0, 5).join(', ')}, provide 5-8 actionable recommendations for policymakers and water management authorities.

${dataContext}

Guidelines:
- Prioritize immediate actions for critical stations
- Include both short-term and long-term measures
- Be specific and actionable
- Consider regulatory, technical, and monitoring aspects
- Keep each recommendation to 1-2 sentences

Return ONLY the recommendations as a numbered list (1., 2., 3., etc.), one per line.
    `.trim();

    const result = await this.model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse numbered list
    const recommendations = text
      .split('\n')
      .filter((line: string) => line.match(/^\d+\./))
      .map((line: string) => line.replace(/^\d+\.\s*/, '').trim())
      .filter(Boolean);

    return recommendations.slice(0, 8);
  }

  /**
   * Generate temporal trends analysis
   */
  private async generateTemporalTrends(dataContext: string): Promise<string> {
    const prompt = `
Based on the multi-year water quality data, analyze temporal trends (60-100 words):
- Are pollution levels increasing or decreasing?
- Which indices show significant changes?
- What might be driving these trends?

${dataContext}

Keep it concise and focused on observable trends.
    `.trim();

    const result = await this.model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  }

  /**
   * Identify critical stations requiring immediate attention
   */
  private identifyCriticalStations(data: WaterQualityData[]): string[] {
    const criticalStations: { id: string; score: number }[] = [];

    data.forEach(station => {
      let score = 0;

      // HPI scoring (>100 = critical)
      const hpiVal = station.hpi ? Number(station.hpi) : 0;
      if (hpiVal > 100) {
        score += 3;
      } else if (hpiVal > 50) {
        score += 2;
      }

      // MI scoring (>3 = seriously affected)
      const miVal = station.mi ? Number(station.mi) : 0;
      if (miVal > 3) {
        score += 3;
      } else if (miVal > 2) {
        score += 2;
      }

      // WQI scoring (>100 = unsuitable)
      const wqiVal = station.wqi ? Number(station.wqi) : 0;
      if (wqiVal > 100) {
        score += 3;
      } else if (wqiVal > 75) {
        score += 2;
      }

      if (score >= 2) {
        criticalStations.push({ id: station.stationId, score });
      }
    });

    // Sort by score and return top stations
    return criticalStations
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(s => s.id);
  }

  /**
   * Get worst performing stations
   */
  private getWorstStations(data: WaterQualityData[], count: number): WaterQualityData[] {
    return data
      .sort((a, b) => {
        const scoreA = Number(a.hpi || 0) + Number(a.mi || 0) * 30 + Number(a.wqi || 0);
        const scoreB = Number(b.hpi || 0) + Number(b.mi || 0) * 30 + Number(b.wqi || 0);
        return scoreB - scoreA;
      })
      .slice(0, count);
  }
}

export default new GeminiService();
