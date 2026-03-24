import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { logger } from '../utils/logger';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const tenantIdHeader = req.headers['x-tenant-id'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    
    try {
      const payload = verifyToken(token);
      
      // Add tenant ID from header if provided
      if (tenantIdHeader && typeof tenantIdHeader === 'string') {
        payload.currentTenantId = tenantIdHeader;
      }
      
      req.user = payload;
      
      // Set userId and tenantId on request for controller use
      (req as any).userId = payload.userId;
      (req as any).tenantId = payload.currentTenantId || payload.tenantId;
      
      return next();
    } catch (error) {
      logger.error('Token verification failed:', error);
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  } catch (error) {
    logger.error('Auth middleware error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const optionalAuthMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      try {
        const payload = verifyToken(token);
        req.user = payload;
      } catch (error) {
        // Token invalid but don't fail - just continue without user
        logger.warn('Optional auth: Invalid token');
      }
    }
    
    next();
  } catch (error) {
    logger.error('Optional auth middleware error:', error);
    next();
  }
};
