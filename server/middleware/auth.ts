import { Request, Response, NextFunction } from 'express';
import { firebaseAuth } from '../lib/firebase-admin';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email?: string;
    phone?: string;
    isAdmin: boolean;
  };
}

const ADMIN_EMAIL = 'ajaysamota500@gmail.com';

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized - No token provided' });
  }

  const token = authHeader.substring(7);

  try {
    const decodedToken = await firebaseAuth.verifyIdToken(token);
    
    req.user = {
      id: decodedToken.uid,
      email: decodedToken.email,
      phone: decodedToken.phone_number,
      isAdmin: decodedToken.email === ADMIN_EMAIL
    };

    next();
  } catch (error) {
    console.error('Token verification failed:', error);
    return res.status(401).json({ error: 'Unauthorized - Token verification failed' });
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Forbidden - Admin access required' });
  }

  next();
}
