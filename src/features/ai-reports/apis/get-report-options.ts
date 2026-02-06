/**
 * GET /api/nirmaya-engine/ai-report/options
 * Get available languages for AI report generation
 * 
 * Returns: { languages: [] }
 */

import { Router, Response, Request } from 'express';
import { asyncHandler } from '../../../utils/controllerHelpers';
import { SUPPORTED_LANGUAGES } from '../services/language.service';

const handler = asyncHandler(async (req: Request, res: Response) => {
  const languages = Object.values(SUPPORTED_LANGUAGES).map(lang => ({
    code: lang.code,
    name: lang.name,
    nativeName: lang.nativeName
  }));

  res.status(200).json({
    success: true,
    data: {
      languages,
      defaults: {
        language: 'en'
      }
    },
    message: 'Report options retrieved successfully'
  });
});

const router = Router();

// GET /api/nirmaya-engine/ai-report/options
router.get('/ai-report/options', handler);

export default router;
