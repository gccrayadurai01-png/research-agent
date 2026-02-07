/**
 * Middleware for enrichment routes
 * Sets req.user from auth context (assumes auth middleware already ran)
 */
import { Request, Response, NextFunction } from 'express';

interface AuthRequest extends Request {
  user?: {
    id: string;
    tenantId: string;
    role: string;
  };
}

export function enrichAuth(req: AuthRequest, res: Response, next: NextFunction) {
  // If no user set, use defaults for development (remove in production)
  if (!req.user) {
    req.user = {
      id: process.env.DEFAULT_USER_ID || '1',
      tenantId: process.env.DEFAULT_TENANT_ID || 'default-tenant',
      role: 'admin'
    };
  }
  next();
}
