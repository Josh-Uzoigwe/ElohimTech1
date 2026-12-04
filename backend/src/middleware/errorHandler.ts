import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';

export const notFoundHandler = (req: Request, res: Response): void => {
    res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
};

export const errorHandler = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            res.status(400).json({ message: 'File size exceeds the 10MB limit' });
            return;
        }
        res.status(400).json({ message: err.message });
        return;
    }

    if (err instanceof SyntaxError && 'body' in err) {
        res.status(400).json({ message: 'Invalid JSON request body' });
        return;
    }

    if (err instanceof mongoose.Error.ValidationError) {
        const details = Object.values(err.errors).map((e) => e.message);
        res.status(400).json({
            message: details[0] || 'Validation failed',
            errors: details,
        });
        return;
    }

    if (err instanceof mongoose.Error.CastError) {
        res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
        return;
    }

    if (typeof err === 'object' && err !== null && 'code' in err && (err as { code?: number }).code === 11000) {
        res.status(409).json({ message: 'A record with that unique value already exists' });
        return;
    }

    if (err instanceof Error && err.message === 'Only image and video files are allowed') {
        res.status(400).json({ message: err.message });
        return;
    }

    console.error('Unhandled server error:', err);
    res.status(500).json({ message: 'Internal server error' });
};
