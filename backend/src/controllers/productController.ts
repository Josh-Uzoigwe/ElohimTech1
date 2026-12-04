import { Request, Response, NextFunction } from 'express';
import mongoose, { FilterQuery } from 'mongoose';
import { Product, Unit, PRODUCT_CATEGORIES, IProduct, ProductCategory } from '../models';
import { IProductSpecifications } from '../models/Product';

interface UnitCounts {
    total: number;
    available: number;
    comingSoon: number;
    taken: number;
}

function escapeRegex(input: string): string {
    return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sanitizeSpecifications(raw: unknown): IProductSpecifications {
    if (!raw || typeof raw !== 'object') return {};
    const source = raw as Record<string, unknown>;
    const allowedKeys: Array<keyof IProductSpecifications> = [
        'processor',
        'ram',
        'storage',
        'display',
        'gpu',
        'battery',
        'weight',
        'os',
        'ports',
    ];
    const cleaned: IProductSpecifications = {};
    for (const key of allowedKeys) {
        const val = source[key];
        if (typeof val === 'string') {
            const trimmed = val.trim();
            if (trimmed) cleaned[key] = trimmed;
        }
    }
    return cleaned;
}

function extractProductPayload(body: Record<string, unknown>, isPartial = false): Record<string, unknown> {
    const payload: Record<string, unknown> = {};

    if (!isPartial || 'name' in body) {
        if (typeof body.name === 'string') payload.name = body.name.trim();
    }
    if (!isPartial || 'brand' in body) {
        if (typeof body.brand === 'string') payload.brand = body.brand.trim();
    }
    if (!isPartial || 'category' in body) {
        if (typeof body.category === 'string') payload.category = body.category.trim();
    }
    if (!isPartial || 'description' in body) {
        payload.description = typeof body.description === 'string' ? body.description.trim() : '';
    }
    if (!isPartial || 'price' in body) {
        const numericPrice = typeof body.price === 'number' ? body.price : Number(body.price);
        payload.price = numericPrice;
    }
    if ('specifications' in body) {
        payload.specifications = sanitizeSpecifications(body.specifications);
    }
    if ('featured' in body && typeof body.featured === 'boolean') {
        payload.featured = body.featured;
    }
    if (!isPartial && body.media && typeof body.media === 'object') {
        const mediaObj = body.media as Record<string, unknown>;
        payload.media = {
            images: Array.isArray(mediaObj.images)
                ? mediaObj.images.filter((item): item is string => typeof item === 'string')
                : [],
            videos: Array.isArray(mediaObj.videos)
                ? mediaObj.videos.filter((item): item is string => typeof item === 'string')
                : [],
        };
    }

    return payload;
}

async function attachUnitCounts(products: IProduct[]) {
    if (products.length === 0) return [];

    const productIds = products.map((p) => p._id as mongoose.Types.ObjectId);
    const aggregated = await Unit.aggregate<{
        _id: mongoose.Types.ObjectId;
        total: number;
        available: number;
        comingSoon: number;
        taken: number;
    }>([
        { $match: { productId: { $in: productIds } } },
        {
            $group: {
                _id: '$productId',
                total: { $sum: 1 },
                available: { $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] } },
                comingSoon: { $sum: { $cond: [{ $eq: ['$status', 'coming_soon'] }, 1, 0] } },
                taken: { $sum: { $cond: [{ $eq: ['$status', 'taken'] }, 1, 0] } },
            },
        },
    ]);

    const countMap = new Map<string, UnitCounts>();
    for (const item of aggregated) {
        countMap.set(item._id.toString(), {
            total: item.total,
            available: item.available,
            comingSoon: item.comingSoon,
            taken: item.taken,
        });
    }

    return products.map((product) => {
        const counts = countMap.get(String(product._id)) ?? {
            total: 0,
            available: 0,
            comingSoon: 0,
            taken: 0,
        };
        return {
            ...product.toObject(),
            unitCounts: counts,
        };
    });
}

// Get all products with optional filters
export const getProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { brand, category, minPrice, maxPrice, availability, search, featured } = req.query;

        const filter: FilterQuery<IProduct> = {};

        if (typeof brand === 'string' && brand.trim()) {
            filter.brand = new RegExp(`^${escapeRegex(brand.trim())}$`, 'i');
        }

        if (typeof category === 'string' && category.trim()) {
            const trimmedCat = category.trim() as ProductCategory;
            if (PRODUCT_CATEGORIES.includes(trimmedCat)) {
                filter.category = trimmedCat;
            } else {
                res.status(400).json({ message: 'Invalid product category filter' });
                return;
            }
        }

        if (typeof featured === 'string' && (featured === 'true' || featured === 'false')) {
            filter.featured = featured === 'true';
        }

        if (typeof minPrice === 'string' || typeof maxPrice === 'string') {
            const priceFilter: { $gte?: number; $lte?: number } = {};
            if (typeof minPrice === 'string' && minPrice.trim() !== '') {
                const parsedMin = Number(minPrice);
                if (Number.isNaN(parsedMin) || parsedMin < 0) {
                    res.status(400).json({ message: 'minPrice must be a valid non-negative number' });
                    return;
                }
                priceFilter.$gte = parsedMin;
            }
            if (typeof maxPrice === 'string' && maxPrice.trim() !== '') {
                const parsedMax = Number(maxPrice);
                if (Number.isNaN(parsedMax) || parsedMax < 0) {
                    res.status(400).json({ message: 'maxPrice must be a valid non-negative number' });
                    return;
                }
                priceFilter.$lte = parsedMax;
            }
            if (
                priceFilter.$gte !== undefined &&
                priceFilter.$lte !== undefined &&
                priceFilter.$gte > priceFilter.$lte
            ) {
                res.status(400).json({ message: 'minPrice cannot be greater than maxPrice' });
                return;
            }
            if (Object.keys(priceFilter).length > 0) {
                filter.price = priceFilter;
            }
        }

        if (typeof search === 'string' && search.trim()) {
            const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
            filter.$or = [
                { name: safePattern },
                { brand: safePattern },
                { description: safePattern },
                { 'specifications.processor': safePattern },
            ];
        }

        const products = await Product.find(filter).sort({ createdAt: -1 });
        let productsWithUnits = await attachUnitCounts(products);

        if (typeof availability === 'string' && availability.trim()) {
            const avail = availability.trim();
            productsWithUnits = productsWithUnits.filter((p) => {
                if (avail === 'available') return p.unitCounts.available > 0;
                if (avail === 'coming_soon') return p.unitCounts.available === 0 && p.unitCounts.comingSoon > 0;
                if (avail === 'out_of_stock') return p.unitCounts.available === 0 && p.unitCounts.comingSoon === 0;
                return true;
            });
        }

        res.json(productsWithUnits);
    } catch (error) {
        next(error);
    }
};

// Get single product with its units
export const getProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        const product = await Product.findById(id);
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        const units = await Unit.find({ productId: product._id }).sort({ createdAt: 1 });

        res.json({
            ...product.toObject(),
            units: units.map((u) => ({
                id: u._id,
                tag: u.uniqueTag,
                status: u.status,
            })),
        });
    } catch (error) {
        next(error);
    }
};

// Create new product (Admin only)
export const createProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const body = (req.body ?? {}) as Record<string, unknown>;
        const payload = extractProductPayload(body, false);

        if (typeof payload.price !== 'number' || Number.isNaN(payload.price) || payload.price < 0) {
            res.status(400).json({ message: 'Valid non-negative price is required' });
            return;
        }

        const product = new Product(payload);
        await product.save();
        res.status(201).json(product);
    } catch (error) {
        next(error);
    }
};

// Update product (Admin only)
export const updateProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        const body = (req.body ?? {}) as Record<string, unknown>;
        const payload = extractProductPayload(body, true);

        if ('price' in payload && (typeof payload.price !== 'number' || Number.isNaN(payload.price) || payload.price < 0)) {
            res.status(400).json({ message: 'Valid non-negative price is required' });
            return;
        }

        const product = await Product.findByIdAndUpdate(
            id,
            { $set: payload },
            { new: true, runValidators: true }
        );
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }
        res.json(product);
    } catch (error) {
        next(error);
    }
};

// Delete product (Admin only)
export const deleteProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        const product = await Product.findByIdAndDelete(id);
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        // Also delete associated unsold units; keep sold units' history in Orders intact
        await Unit.deleteMany({ productId: product._id });
        res.json({ message: 'Product deleted' });
    } catch (error) {
        next(error);
    }
};

// Get featured products (with unitCounts included)
export const getFeaturedProducts = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const products = await Product.find({ featured: true }).sort({ createdAt: -1 }).limit(6);
        const productsWithUnits = await attachUnitCounts(products);
        res.json(productsWithUnits);
    } catch (error) {
        next(error);
    }
};
