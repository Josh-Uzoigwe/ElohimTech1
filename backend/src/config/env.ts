import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

function resolveJwtSecret(): string {
    const secret = process.env.JWT_SECRET?.trim();
    if (secret) {
        return secret;
    }

    if (isProduction) {
        console.error(
            '🚨 CRITICAL WARNING: JWT_SECRET environment variable is not set in production! Set JWT_SECRET in your Vercel project settings immediately.'
        );
    } else {
        console.warn('⚠️  JWT_SECRET is not set. Using development secret. Set JWT_SECRET in .env for production.');
    }

    return 'elohimtech-default-jwt-secret-override-in-env';
}

const defaultAllowedOrigins = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://elohim-tech1.vercel.app',
];

export const env = {
    nodeEnv: process.env.NODE_ENV || 'development',
    isProduction,
    isVercel: Boolean(process.env.VERCEL),
    port: parseInt(process.env.PORT || '5000', 10),
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/elohimtech',
    jwtSecret: resolveJwtSecret(),
    corsOrigins: process.env.CORS_ORIGINS
        ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
        : defaultAllowedOrigins,
    adminEmail: (process.env.ADMIN_EMAIL || (isProduction ? '' : 'admin@elohimtech.com')).trim().toLowerCase(),
    adminPassword: process.env.ADMIN_PASSWORD || (isProduction ? '' : 'Admin@123'),
    autoSeed: process.env.AUTO_SEED === 'true' || (!isProduction && process.env.AUTO_SEED !== 'false'),
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
        apiKey: process.env.CLOUDINARY_API_KEY || '',
        apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    },
};
