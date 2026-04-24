import { Request, Response, NextFunction } from 'express';
import { AIFactory } from '../services/ai/ai.factory';
import { IAIProvider } from '../services/ai/ai.interface';

export interface AIRequest extends Request {
  aiProvider?: IAIProvider;
}

export const aiMiddleware = (req: AIRequest, res: Response, next: NextFunction): void => {
  try {
    const overrideProvider = (req.headers['x-ai-provider'] as string) || req.body.provider;
    const provider = AIFactory.getProvider(overrideProvider);
    req.aiProvider = provider;
    next();
  } catch (error) {
    console.error('[AI Middleware] Initialization error:', error);
    res.status(500).json({ success: false, provider: 'unknown', error: 'Failed to initialize AI provider' });
  }
};
