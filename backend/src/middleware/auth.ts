import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthRequest extends Request {
    adminId?: string;
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
    try {
        const authHeader = req.header('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({ message: 'No token, authorization denied' });
            return;
        }

        const token = authHeader.slice('Bearer '.length).trim();
        if (!token) {
            res.status(401).json({ message: 'No token, authorization denied' });
            return;
        }

        const decoded = jwt.verify(token, env.jwtSecret) as { id?: string };
        if (!decoded?.id || typeof decoded.id !== 'string') {
            res.status(401).json({ message: 'Token payload is invalid' });
            return;
        }

        req.adminId = decoded.id;
        next();
    } catch {
        res.status(401).json({ message: 'Token is expired or invalid' });
    }
};
