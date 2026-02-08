/**
 * Chat Service
 *
 * Handles chat interactions with OpenAI LLM:
 * - System prompt generation
 * - Context injection
 * - Response generation
 */

import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';
import { logger } from '../../../utils/logger';
import HttpException from '../../../utils/httpException';
import { config } from '../../../utils/validateEnv';
import { chatbotConfig } from '../config/chatbot.config';
import { searchDocuments, buildContextFromResults, extractSourceReferences, hasDocuments } from './search.service';
import { MessageSource } from '../shared/interface';

const { llm: llmConfig, chat: chatConfig } = chatbotConfig;

// Initialize OpenAI client
const openai = createOpenAI({
  apiKey: config.OPENAI_API_KEY,
});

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

    // Extract source references
    const sources = extractSourceReferences(searchResults);

    // Generate system prompt with context
    const systemPrompt = buildSystemPrompt(context);

    // Build messages array for LLM
    const messages = buildMessagesArray(systemPrompt, conversationHistory, userMessage);

    // Call OpenAI LLM
    const response = await generateText({
      model: openai(llmConfig.defaultModel),
      messages,
      maxTokens: llmConfig.maxTokens,
      temperature: llmConfig.temperature,
    } as Parameters<typeof generateText>[0]);

    const assistantMessage = response.text;

    logger.info(`✅ Generated response (${assistantMessage.length} chars)`);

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
