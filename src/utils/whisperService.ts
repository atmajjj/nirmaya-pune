/**
 * Whisper Service
 *
 * Handles audio transcription using OpenAI Whisper API
 * Supports multiple audio formats: mp3, mp4, mpeg, mpga, m4a, ogg, opus, flac, wav, webm
 */

import { logger } from './logger';
import HttpException from './httpException';
import { config } from './validateEnv';
import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';

interface TranscriptionResult {
  text: string;
  duration?: number;
}

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: config.OPENAI_API_KEY,
});

/**
 * Transcribe audio file using Whisper API
 * @param audioBuffer - Audio file buffer
 * @param filename - Original filename
 * @returns Transcribed text
 */
export async function transcribeAudio(
  audioBuffer: Buffer,
  filename: string
): Promise<TranscriptionResult> {
  try {
    if (!config.OPENAI_API_KEY) {
      logger.error('❌ OpenAI API key not configured');
      throw new HttpException(500, 'OpenAI API key not configured');
    }

    logger.info(`🎤 Transcribing audio: ${filename}`);

    // Create a temporary file for the audio buffer
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const tempFilePath = path.join(tempDir, filename);
    fs.writeFileSync(tempFilePath, audioBuffer);

    try {
      // Call Whisper API using OpenAI SDK
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempFilePath),
        model: 'whisper-1',
        language: 'en',
      });

      logger.info(
        `✅ Audio transcribed successfully: ${transcription.text.substring(0, 50)}...`
      );

      return {
        text: transcription.text,
        duration: undefined, // Whisper API doesn't return duration
      };
    } finally {
      // Clean up temporary file
      try {
        fs.unlinkSync(tempFilePath);
      } catch (err) {
        logger.warn(`Could not delete temp file ${tempFilePath}:`, err);
      }
    }
  } catch (error: any) {
    const errorMessage = error?.message || 'Unknown error';
    const status = error?.status || 500;

    logger.error('❌ Transcription error:', {
      message: errorMessage,
      status,
      originalError: error,
    });

    if (error instanceof HttpException) {
      throw error;
    }

    // Handle specific OpenAI errors
    if (error?.error?.type === 'authentication_error') {
      throw new HttpException(401, 'OpenAI API authentication failed. Check your API key.');
    }

    if (error?.error?.type === 'invalid_request_error') {
      throw new HttpException(400, `Invalid request: ${error?.error?.message}`);
    }

    if (error?.error?.type === 'rate_limit_error') {
      throw new HttpException(429, 'OpenAI API rate limit exceeded. Please try again later.');
    }

    throw new HttpException(
      status,
      `Transcription failed: ${errorMessage}`
    );
  }
}

/**
 * Transcribe audio from file path
 * @param filePath - Path to audio file
 * @returns Transcribed text
 */
export async function transcribeAudioFile(
  filePath: string
): Promise<TranscriptionResult> {
  try {
    if (!fs.existsSync(filePath)) {
      throw new HttpException(404, `Audio file not found: ${filePath}`);
    }

    const audioBuffer = fs.readFileSync(filePath);
    const filename = path.basename(filePath);
    return await transcribeAudio(audioBuffer, filename);
  } catch (error) {
    logger.error('File transcription error:', error);
    throw error;
  }
}

/**
 * Transcribe multiple audio files
 * @param audioBuffers - Array of audio file buffers
 * @returns Array of transcribed texts
 */
export async function transcribeMultipleAudio(
  audioBuffers: Array<{ buffer: Buffer; filename: string }>
): Promise<TranscriptionResult[]> {
  const results: TranscriptionResult[] = [];

  for (const { buffer, filename } of audioBuffers) {
    try {
      const result = await transcribeAudio(buffer, filename);
      results.push(result);
    } catch (error) {
      logger.error(`Failed to transcribe ${filename}:`, error);
      // Continue with next file instead of failing completely
      results.push({ text: '', duration: 0 });
    }
  }

  return results;
}
