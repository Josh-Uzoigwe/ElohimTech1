import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { Product } from '../models';
import { env } from '../config/env';

function ensureCloudinaryConfigured(): boolean {
    const { cloudName, apiKey, apiSecret } = env.cloudinary;
    if (!cloudName || !apiKey || !apiSecret) {
        return false;
    }
    cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
    });
    return true;
}

function extractCloudinaryPublicId(url: string): string | null {
    if (!url.includes('res.cloudinary.com')) {
        return null;
    }
    // Match everything after `/upload/` (and optional transformation/version segments) without file extension
    const match = url.match(/\/upload\/(?:.*\/)?v\d+\/(.+)\.[a-zA-Z0-9]+$/) || url.match(/\/upload\/(.+)\.[a-zA-Z0-9]+$/);
    return match?.[1] || null;
}

// Multer memory storage for handling file uploads
const storage = multer.memoryStorage();
export const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (_req, file, cb) => {
        if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image and video files are allowed'));
        }
    },
});

// Upload media to Cloudinary
export const uploadMedia = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({ message: 'No file uploaded' });
            return;
        }

        const { productId, mediaType } = req.body ?? {};

        if (typeof productId !== 'string' || !mongoose.isValidObjectId(productId)) {
            res.status(400).json({ message: 'Valid Product ID is required' });
            return;
        }

        // Verify product exists BEFORE streaming file to Cloudinary
        const product = await Product.findById(productId);
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        if (!ensureCloudinaryConfigured()) {
            res.status(503).json({
                message: 'Cloudinary media storage is not configured on the server. Set CLOUDINARY_* environment variables.',
            });
            return;
        }

        const isVideo = mediaType === 'video' || req.file.mimetype.startsWith('video/');
        const resourceType: 'video' | 'image' = isVideo ? 'video' : 'image';
        const fileBuffer = req.file.buffer;

        const result = await new Promise<UploadApiResponse>((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: 'elohimtech',
                    resource_type: resourceType,
                    transformation: isVideo
                        ? [{ quality: 'auto' }]
                        : [{ width: 1200, height: 900, crop: 'limit', quality: 'auto' }],
                },
                (error, uploadResult) => {
                    if (error || !uploadResult) {
                        reject(error || new Error('Empty response from Cloudinary'));
                    } else {
                        resolve(uploadResult);
                    }
                }
            );
            uploadStream.end(fileBuffer);
        });

        try {
            if (isVideo) {
                product.media.videos.push(result.secure_url);
            } else {
                product.media.images.push(result.secure_url);
            }
            await product.save();
        } catch (saveError) {
            // Clean up orphaned asset in Cloudinary with matching resource_type
            await cloudinary.uploader.destroy(result.public_id, { resource_type: resourceType }).catch(() => undefined);
            throw saveError;
        }

        res.status(201).json({
            message: 'Media uploaded successfully',
            url: result.secure_url,
            publicId: result.public_id,
            mediaType: resourceType,
        });
    } catch (error) {
        next(error);
    }
};

// Delete media from product (and Cloudinary if hosted there)
export const deleteMedia = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { productId, url, mediaType } = req.body ?? {};

        if (typeof productId !== 'string' || !mongoose.isValidObjectId(productId) || typeof url !== 'string' || !url.trim()) {
            res.status(400).json({ message: 'Valid Product ID and media URL are required' });
            return;
        }

        const product = await Product.findById(productId);
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        const publicId = extractCloudinaryPublicId(url);
        if (publicId && ensureCloudinaryConfigured()) {
            await cloudinary.uploader.destroy(publicId, {
                resource_type: mediaType === 'video' ? 'video' : 'image',
            });
        }

        if (mediaType === 'video') {
            product.media.videos = product.media.videos.filter((v) => v !== url);
        } else {
            product.media.images = product.media.images.filter((i) => i !== url);
        }

        await product.save();

        res.json({ message: 'Media deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Get all media for a product
export const getProductMedia = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { productId } = req.params;
        if (!mongoose.isValidObjectId(productId)) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        const product = await Product.findById(productId);
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        res.json({
            productId: product._id,
            productName: product.name,
            images: product.media.images,
            videos: product.media.videos,
        });
    } catch (error) {
        next(error);
    }
};
