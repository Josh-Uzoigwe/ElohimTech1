import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

function resolveJwtSecret(): string {
    const secret = process.env.JWT_SECRET?.trim();
    if (secret) {
        return secret;
    }

    if (isProduction) {
        throw new Error('FATAL: JWT_SECRET environment variable must be set in production.');
    }

    console.warn('⚠️  JWT_SECRET is not set. Using development-only secret. Set JWT_SECRET in .env for production.');
    return 'elohimtech-dev-only-jwt-secret-change-me';
}

export const env = {
    nodeEnv: process.env.NODE_ENV || 'development',
    isProduction,
    port: parseInt(process.env.PORT || '5000', 10),
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/elohimtech',
    jwtSecret: resolveJwtSecret(),
    corsOrigins: process.env.CORS_ORIGINS
        ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
        : ['http://localhost:3000', 'http://127.0.0.1:3000'],
    adminEmail: (process.env.ADMIN_EMAIL || (isProduction ? '' : 'admin@elohimtech.com')).trim().toLowerCase(),
    adminPassword: process.env.ADMIN_PASSWORD || (isProduction ? '' : 'Admin@123'),
    autoSeed: process.env.AUTO_SEED === 'true' || (!isProduction && process.env.AUTO_SEED !== 'false'),
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
        apiKey: process.env.CLOUDINARY_API_KEY || '',
        apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    },
};
