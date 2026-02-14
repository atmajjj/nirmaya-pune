/**
 * Chat Service
 *
 * Handles chat interactions with OpenAI LLM:
 * - System prompt generation
 * - Context injection
 * - Response generation
 */

import { logger } from '../../../utils/logger';
import HttpException from '../../../utils/httpException';
import { config } from '../../../utils/validateEnv';
import { chatbotConfig } from '../config/chatbot.config';
import { searchDocuments, buildContextFromResults, extractSourceReferences, hasDocuments } from './search.service';
import { MessageSource } from '../shared/interface';

const { llm: llmConfig, chat: chatConfig } = chatbotConfig;

type ChatCompletionMessage = { role: 'system' | 'user' | 'assistant'; content: string };

const PROVIDER_BASE_URLS: Record<string, string> = {
  openai: 'https://api.openai.com/v1',
  groq: 'https://api.groq.com/openai/v1',
};

async function callChatCompletions(params: {
  provider: 'openai' | 'groq';
  apiKey: string;
  model: string;
  messages: ChatCompletionMessage[];
  temperature: number;
  maxTokens: number;
}): Promise<string> {
  const baseUrl = PROVIDER_BASE_URLS[params.provider];
  if (!baseUrl) {
    throw new Error(`Unsupported LLM provider: ${params.provider}`);
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.apiKey}`,
    },
    body: JSON.stringify({
      model: params.model,
      messages: params.messages,
      temperature: params.temperature,
      max_tokens: params.maxTokens,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({})) as { error?: { message?: string } };
    const message = errorBody?.error?.message || `LLM request failed with ${response.status}`;
    throw new Error(message);
  }

  const data = await response.json() as { choices?: { message?: { content?: string } }[] };
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('LLM returned an empty response');
  }

  return content as string;
}

/**
 * Generate a chat response based on user message and context
 * @param userMessage - User's message
 * @param conversationHistory - Previous messages for context
 * @returns Chat response with sources
 */
export async function generateChatResponse(
  userMessage: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<{ message: string; sources: MessageSource[] }> {
  try {
    logger.info(`💬 Processing chat message: "${userMessage.substring(0, 50)}..."`);

    // Check if any documents exist
    const documentsExist = await hasDocuments();
    
    if (!documentsExist) {
      return {
        message: `Hello! I'm **NIRA**, your Nirmaya Intelligent Research Assistant. 🌊

I specialize in groundwater quality analysis and can help you with:
- **Water Quality Indices**: HPI, MI, WQI calculations and interpretations
- **Heavy Metal Analysis**: Arsenic, Lead, Fluoride, and other contaminant levels
- **Health Impacts**: Understanding how water quality affects public health
- **Platform Features**: Data upload, reports, GeoMap visualization

Currently, no documents have been uploaded to my knowledge base. However, I can still answer general questions about:
- Water quality standards (BIS/WHO guidelines)
- Heavy metal pollution and its effects
- Nirmaya platform features and usage

How can I assist you today?`,
        sources: [],
      };
    }

    // Search for relevant context
    const searchResults = await searchDocuments(userMessage, chatConfig.maxContextMessages);

    // Build context from search results
    const context = buildContextFromResults(searchResults);
    // Debug: Log context being sent to LLM
    logger.info(`📄 Context for LLM (${context.length} chars): "${context.substring(0, 200)}..."`);

    // Build system prompt and messages array
    const systemPrompt = buildSystemPrompt(context);
    const messages = buildMessagesArray(systemPrompt, conversationHistory, userMessage);
    // Extract source references
    const sources = extractSourceReferences(searchResults);

    // Call LLM via OpenAI-compatible API (avoids SDK model spec issues)
    const provider = (config.LLM_PROVIDER || llmConfig.provider) as 'openai' | 'groq';
    const modelId = config.LLM_MODEL || llmConfig.defaultModel;
    const apiKey = provider === 'groq' ? config.GROQ_API_KEY : config.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error(`Missing API key for provider: ${provider}`);
    }

    const assistantMessage = await callChatCompletions({
      provider,
      apiKey,
      model: modelId,
      messages,
      temperature: llmConfig.temperature,
      maxTokens: llmConfig.maxTokens,
    });
    // Extra debug: Log search results
    logger.info(`🔍 Search results for '${userMessage}': ${JSON.stringify(searchResults, null, 2)}`);

    logger.info(`✅ Generated response (${assistantMessage.length} chars)`);

    // Fallback: If context is empty, show top chunks for debugging
    if (!context || context.trim().length === 0) {
      logger.warn('⚠️ No context found for query. Returning top chunks for debugging.');
      if (searchResults.length > 0) {
        const fallbackContext = searchResults.slice(0, 3).map(r => r.text).join('\n---\n');
        logger.info(`🔎 Fallback context: ${fallbackContext.substring(0, 200)}...`);
      }
    }

    return {
      message: assistantMessage,
      sources,
    };
  } catch (error) {
    logger.error('❌ Chat response generation failed:', error);
    
    if (error instanceof HttpException) throw error;
    
    throw new HttpException(
      500,
      `Chat failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Build system prompt with context
 */
function buildSystemPrompt(context: string): string {
  if (!context || context.trim().length === 0) {
    return `You are NIRA (Nirmaya Intelligent Research Assistant), an expert AI assistant for the Nirmaya groundwater quality monitoring platform.

No specific document context was found for this query. However, you can still help using your expertise in:
- Water quality analysis (HPI, MI, WQI indices)
- Groundwater contamination and heavy metals (As, Pb, Cd, Cr, F, etc.)
- Indian water quality standards (BIS IS 10500:2012, WHO guidelines)
- Health impacts of water contamination
- Nirmaya platform features and usage

Guidelines for this response:
1. Use your general knowledge about water quality and groundwater science
2. Provide accurate, helpful information
3. Recommend consulting local water authorities for specific concerns
4. Guide users to upload relevant documents for more specific answers
5. Stay focused on water quality and Nirmaya-related topics

Be professional, scientific, and helpful. Prioritize public health in your advice.`;
  }

  return chatbotConfig.systemPrompt.replace('{context}', context);
}

/**
 * Build messages array for LLM
 */
function buildMessagesArray(
  systemPrompt: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
  userMessage: string
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemPrompt },
  ];

  // Add recent conversation history (last N messages)
  const recentHistory = conversationHistory.slice(-chatConfig.maxContextMessages * 2);
  for (const msg of recentHistory) {
    messages.push({
      role: msg.role,
      content: msg.content,
    });
  }

  // Add current user message
  messages.push({
    role: 'user',
    content: userMessage,
  });

  return messages;
}

/**
 * Generate a title for a chat session based on the first message
 */
export async function generateSessionTitle(firstMessage: string): Promise<string> {
  try {
    // Simple approach: take first few words
    const words = firstMessage.split(/\s+/).slice(0, 6);
    let title = words.join(' ');

    if (title.length > chatConfig.sessionTitleMaxLength) {
      title = title.substring(0, chatConfig.sessionTitleMaxLength - 3) + '...';
    }

    return title || 'New Chat';
  } catch (error) {
    logger.error('Error generating session title:', error);
    return 'New Chat';
  }
}

/**
 * Get available LLM models
 */
export function getAvailableModels(): string[] {
  return llmConfig.availableModels;
}