import { env } from './config/env';
import mongoose from 'mongoose';
import { Admin, Product, Unit, Order } from './models';
import { SAMPLE_PRODUCTS } from './data/sampleProducts';

const seedData = async () => {
    try {
        await mongoose.connect(env.mongoUri);
        console.log('📦 Connected to MongoDB');

        // Clear all collections cleanly so no orphaned units or orders remain
        await Promise.all([
            Admin.deleteMany({}),
            Product.deleteMany({}),
            Unit.deleteMany({}),
            Order.deleteMany({}),
        ]);
        console.log('🗑️  Cleared existing Admins, Products, Units, and Orders');

        // Create Admin
        const seedEmail = env.adminEmail || 'admin@elohimtech.com';
        const seedPassword = env.adminPassword || 'Admin@123';
        const admin = await Admin.create({
            email: seedEmail,
            password: seedPassword,
            name: 'Elohimtech Admin',
        });
        console.log('✅ Admin created:', admin.email);

        // Create Sample Products + Units
        let totalUnits = 0;
        for (const productData of SAMPLE_PRODUCTS) {
            const product = await Product.create(productData);
            const unitCount = productData.category === 'Laptop' ? 2 : 3;
            for (let i = 0; i < unitCount; i++) {
                await Unit.create({
                    productId: product._id,
                    status: i < 2 ? 'available' : 'coming_soon',
                });
                totalUnits++;
            }
        }

        console.log(`✅ Created ${SAMPLE_PRODUCTS.length} products and ${totalUnits} unit tags`);
        console.log('\n🎉 Database seeded successfully!');

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        await mongoose.connection.close().catch(() => undefined);
        process.exit(1);
    }
};

void seedData();
