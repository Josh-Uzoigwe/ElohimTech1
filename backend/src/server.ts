import { env } from './config/env';
import express from 'express';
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

// Security & request parsing middleware
app.use(securityHeaders);
app.use(
    cors({
        origin: (origin, callback) => {
            // Allow non-browser / server-to-server requests or wildcard if explicitly set
            if (!origin || env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
                callback(null, true);
                return;
            }
            if (!env.isProduction) {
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

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/units', unitRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/media', mediaRoutes);

// Health check
app.get('/api/health', (_req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.status(dbReady ? 200 : 503).json({
        status: dbReady ? 'ok' : 'degraded',
        database: dbReady ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString(),
    });
});

// 404 and Central Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Create default admin if configured and not already present
async function createDefaultAdmin(): Promise<void> {
    if (!env.adminEmail || !env.adminPassword) {
        console.warn('ℹ️  Skipping automatic admin bootstrap (ADMIN_EMAIL / ADMIN_PASSWORD not set).');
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

// Seed sample products in development (or when AUTO_SEED=true) if collection is empty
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

// Connect to MongoDB and start server
mongoose
    .connect(env.mongoUri)
    .then(async () => {
        console.log('📦 Connected to MongoDB');

        await createDefaultAdmin();
        await seedProductsIfEmpty();

        const server = app.listen(env.port, () => {
            console.log(`🚀 Server running on http://localhost:${env.port} (${env.nodeEnv})`);
        });

        // Graceful shutdown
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
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    });

export default app;
