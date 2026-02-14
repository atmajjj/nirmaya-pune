/**
 * Transcribe Audio API
 *
 * POST /api/chatbot/transcribe
 *
 * Transcribe audio files to text using Whisper AI
 */

import { Router, Response, Request } from 'express';
import { requireAuth } from '../../../middlewares/auth.middleware';
import { ResponseFormatter } from '../../../utils/responseFormatter';
import { asyncHandler } from '../../../utils/controllerHelpers';
import { transcribeAudio } from '../../../utils/whisperService';
import { logger } from '../../../utils/logger';
import HttpException from '../../../utils/httpException';
import multer from 'multer';

// Configure multer for in-memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit for Whisper API
  },
  fileFilter: (req, file, cb) => {
    // Accept audio files
    const allowedMimes = [
      'audio/mpeg',
      'audio/mp4',
      'audio/wav',
      'audio/webm',
      'audio/ogg',
      'audio/flac',
      'audio/aac',
      'audio/m4a',
      'audio/x-m4a',
      'audio/x-wav',
      'audio/x-webm',
    ];

    if (allowedMimes.includes(file.mimetype) || file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(
        new HttpException(
          400,
          `Invalid audio format: ${file.mimetype}. Supported: mp3, mp4, wav, webm, ogg, flac, aac, m4a`
        )
      );
    }
  },
});

/**
 * Transcribe audio handler
 */
const handler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    logger.warn('No audio file provided in request');
    throw new HttpException(400, 'No audio file provided');
  }

  logger.info(`🎤 Transcribing audio file: ${req.file.originalname} (${req.file.size} bytes)`);

  try {
    const result = await transcribeAudio(req.file.buffer, req.file.originalname);

    ResponseFormatter.success(
      res,
      {
        text: result.text,
        duration: result.duration,
        filename: req.file.originalname,
      },
      'Audio transcribed successfully'
    );
  } catch (error) {
    logger.error('Transcription handler error:', error);
    throw error;
  }
});

const router = Router();

// POST /api/chatbot/transcribe - Transcribe audio to text (authenticated users)
router.post('/transcribe', requireAuth, upload.single('audio'), handler);

export default router;
