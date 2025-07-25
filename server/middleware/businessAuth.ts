import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/auth';

export interface AuthenticatedBusinessRequest extends Request {
  businessUser?: {
    userId: number;
    email: string;
  };
}

export function authenticateBusinessUser(req: AuthenticatedBusinessRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token de acesso não fornecido' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    console.log('Authenticating token:', token.substring(0, 20) + '...');
    
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return res.status(401).json({ message: 'Token inválido' });
    }

    console.log('Decoded token payload:', decoded);
    req.businessUser = decoded;
    next();
  } catch (error) {
    console.error('Business authentication error:', error);
    return res.status(401).json({ message: 'Erro de autenticação' });
  }
}