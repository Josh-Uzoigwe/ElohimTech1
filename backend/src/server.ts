import { env } from './config/env';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { authRoutes, productRoutes, unitRoutes, orderRoutes, mediaRoutes } from './routes';
import { Admin, Product, Unit } from './models';
import { SAMPLE_PRODUCTS } from './data/sampleProducts';
import { securityHeaders } from './middleware/security';
import { notFoundHandler, errorHandler } from './middleware/errorHandler';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

function isAllowedOrigin(origin: string): boolean {
    if (env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
        return true;
    }
    // Allow Vercel preview deployment URLs for this project
    if (/^https:\/\/elohim-tech1(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin)) {
        return true;
    }
    return !env.isProduction;
}

// Security & request parsing middleware
app.use(securityHeaders);
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || isAllowedOrigin(origin)) {
                callback(null, true);
                return;
            }
            callback(new Error(`Origin ${origin} not allowed by CORS`));
        },
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Cached MongoDB connection promise for Vercel serverless cold-starts & warm reuse
let connectionPromise: Promise<typeof mongoose> | null = null;
let bootstrapCompleted = false;

async function createDefaultAdmin(): Promise<void> {
    if (!env.adminEmail || !env.adminPassword) {
        return;
    }

    try {
        const adminExists = await Admin.findOne({ email: env.adminEmail });
        if (!adminExists) {
            const admin = new Admin({
                email: env.adminEmail,
                password: env.adminPassword,
                name: 'Elohimtech Admin',
            });
            await admin.save();
            console.log(`✅ Default admin created (${env.adminEmail})`);
        }
    } catch (error) {
        console.error('Error creating default admin:', error);
    }
}

async function seedProductsIfEmpty(): Promise<void> {
    if (!env.autoSeed) return;

    const productCount = await Product.countDocuments();
    if (productCount > 0) return;

    console.log('🌱 Seeding sample products...');

    for (const productData of SAMPLE_PRODUCTS) {
        const product = new Product(productData);
        await product.save();

        const unitCount = productData.category === 'Laptop' ? 2 : 3;
        for (let i = 0; i < unitCount; i++) {
            const unit = new Unit({
                productId: product._id,
                status: i < 2 ? 'available' : 'coming_soon',
            });
            await unit.save();
        }
    }

    console.log('✅ Sample products seeded');
}

export async function connectToDatabase(): Promise<void> {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(env.mongoUri).catch((err) => {
            connectionPromise = null;
            throw err;
        });
    }

    await connectionPromise;

    if (!bootstrapCompleted) {
        bootstrapCompleted = true;
        await createDefaultAdmin();
        await seedProductsIfEmpty();
    }
}

// Ensure DB is connected before serving API requests (critical for Vercel Serverless)
app.use('/api', async (req: Request, res: Response, next: NextFunction) => {
    if (req.path === '/health') {
        next();
        return;
    }
    try {
        await connectToDatabase();
        next();
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        res.status(503).json({ message: 'Database connection unavailable' });
    }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/units', unitRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/media', mediaRoutes);

// Health check
app.get('/api/health', async (_req, res) => {
    try {
        await connectToDatabase();
        res.status(200).json({
            status: 'ok',
            database: 'connected',
            timestamp: new Date().toISOString(),
        });
    } catch {
        res.status(503).json({
            status: 'degraded',
            database: 'disconnected',
            timestamp: new Date().toISOString(),
        });
    }
});

// 404 and Central Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Start standalone HTTP listener only when not running on Vercel Serverless
if (!env.isVercel) {
    connectToDatabase()
        .then(() => {
            console.log('📦 Connected to MongoDB');
            const server = app.listen(env.port, () => {
                console.log(`🚀 Server running on http://localhost:${env.port} (${env.nodeEnv})`);
            });

            const shutdown = async (signal: string) => {
                console.log(`\n${signal} received. Closing HTTP server and MongoDB connection...`);
                server.close(async () => {
                    await mongoose.connection.close();
                    process.exit(0);
                });
            };

            process.on('SIGINT', () => void shutdown('SIGINT'));
            process.on('SIGTERM', () => void shutdown('SIGTERM'));
        })
        .catch((error) => {
            console.error('❌ MongoDB startup connection error:', error);
            process.exit(1);
        });
}

export default app;
