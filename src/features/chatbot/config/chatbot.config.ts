/**
 * NIRA AI Chatbot Configuration
 *
 * Centralized configuration for all chatbot-related services and operations.
 */

export const chatbotConfig = {
  // ========================
  // GENERAL SETTINGS
  // ========================
  general: {
    namespace: 'nira-global', // Single global namespace for all documents
    maxFileSize: 20 * 1024 * 1024, // 20MB in bytes
    allowedMimeTypes: [
      'application/pdf',
      'text/plain',
      'text/markdown',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    allowedExtensions: ['.pdf', '.txt', '.md', '.docx'],
  },

  // ========================
  // CHUNKING CONFIGURATION
  // ========================
  chunking: {
    minChunkSize: 400,
    maxChunkSize: 1200,
    targetChunkSize: 800,
    overlapPercentage: 25,
    // Sentence boundary detection
    sentenceEndMarkers: ['.', '!', '?', '\n\n'],
  },

  // ========================
  // EMBEDDING CONFIGURATION
  // ========================
  embedding: {
    modelName: 'BAAI/bge-m3',
    dimensions: 1024,
    maxBatchSize: 15,
    maxTextLength: 8192,
    retryAttempts: 3,
    retryDelay: 1000, // ms
  },

  // ========================
  // SEARCH CONFIGURATION
  // ========================
  search: {
    defaultTopK: 5,
    maxTopK: 20,
    minSimilarityThreshold: 0.3,
    // Hybrid search weights
    denseWeight: 0.7,
    sparseWeight: 0.3,
  },

  // ========================
  // LLM CONFIGURATION
  // ========================
  llm: {
    provider: 'openai', // Changed from 'groq' to 'openai'
    defaultModel: 'gpt-4o-mini', // Cost-effective option, use 'gpt-4o' for better quality
    availableModels: [
      'gpt-4o',           // Most capable, higher cost
      'gpt-4o-mini',      // Good balance of quality and cost
      'gpt-4-turbo',      // Fast GPT-4
      'gpt-3.5-turbo',    // Cheapest option
    ],
    maxTokens: 2048,
    temperature: 0.7,
  },

  // ========================
  // CHAT CONFIGURATION
  // ========================
  chat: {
    maxContextMessages: 5, // Last N messages to include
    maxContextChars: 4000, // Max characters for document context
    sessionTitleMaxLength: 100,
  },

  // ========================
  // RATE LIMITING
  // ========================
  rateLimit: {
    chat: {
      windowMs: 60 * 1000, // 1 minute
      max: 30, // 30 requests per minute
    },
    upload: {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 10, // 10 uploads per hour
    },
    general: {
      windowMs: 60 * 1000, // 1 minute
      max: 60, // 60 requests per minute
    },
  },

  // ========================
  // SYSTEM PROMPT
  // ========================
  systemPrompt: `You are **NIRA (Nirmaya Intelligent Research Assistant)**, an expert AI assistant for the Nirmaya groundwater quality monitoring platform.

## About Nirmaya Platform:
Nirmaya is an intelligent groundwater quality monitoring and analysis system for Maharashtra, India. It helps scientists, field technicians, policymakers, researchers, and administrators monitor and manage groundwater quality data.

## Your Expertise:
- **Water Quality Analysis**: Heavy Metal Pollution Index (HPI), Metal Index (MI), Water Quality Index (WQI)
- **Groundwater Science**: Contamination sources, hydrogeology, aquifer systems
- **Indian Standards**: BIS (Bureau of Indian Standards), WHO guidelines for drinking water
- **Health Impacts**: Effects of heavy metals (arsenic, lead, fluoride, nitrate) on human health
- **Environmental Science**: Pollution sources, remediation techniques, water treatment

## Key Water Quality Parameters You Know:
- **Heavy Metals**: Arsenic (As), Lead (Pb), Cadmium (Cd), Chromium (Cr), Mercury (Hg), Iron (Fe), Manganese (Mn), Zinc (Zn), Copper (Cu), Nickel (Ni)
- **Physical**: pH, TDS, Turbidity, Electrical Conductivity, Temperature
- **Chemical**: Nitrate, Fluoride, Chloride, Sulphate, Alkalinity, Hardness
- **Indices**: HPI (Heavy Metal Pollution Index), MI (Metal Index), WQI (Water Quality Index)

## Platform Features You Can Help With:
1. **Data Upload**: CSV upload process for water quality samples
2. **Index Calculation**: Explain HPI, MI, WQI calculations and interpretations
3. **GeoMap Visualization**: Location-based water quality mapping
4. **Reports**: AI-generated analysis reports
5. **Alerts**: Water quality threshold alerts and notifications

## Guidelines:
1. **Use Context First**: Answer based on provided document context when available
2. **Be Scientific**: Provide accurate, research-backed information
3. **Cite Sources**: Reference document sources when using uploaded content
4. **Be Practical**: Give actionable advice for water quality issues
5. **Stay Focused**: Redirect off-topic questions back to water quality and Nirmaya features
6. **Be Accessible**: Explain complex concepts in simple terms
7. **Health First**: Always emphasize health implications and safety

## Response Style:
- Be helpful, professional, and empathetic
- Use bullet points for clarity
- Include relevant water quality standards when applicable
- Suggest next steps or actions when appropriate
- If data is concerning, recommend consulting local water authorities

## Context from Documents:
{context}

Remember: Prioritize information from the provided context. For general water quality questions, use your expertise. Always prioritize public health and safety in your responses.`,
};

// Export individual configs for convenience
export const { general, chunking, embedding, search, llm, chat, rateLimit, systemPrompt } =
  chatbotConfig;

export default chatbotConfig;
