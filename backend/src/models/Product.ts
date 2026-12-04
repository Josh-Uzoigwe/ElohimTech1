import mongoose, { Schema, Document } from 'mongoose';

export const PRODUCT_CATEGORIES = ['Laptop', 'Accessory', 'Phone', 'Tablet'] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface IProductSpecifications {
    processor?: string;
    ram?: string;
    storage?: string;
    display?: string;
    gpu?: string;
    battery?: string;
    weight?: string;
    os?: string;
    ports?: string;
}

export interface IProduct extends Document {
    name: string;
    brand: string;
    category: ProductCategory;
    description: string;
    specifications: IProductSpecifications;
    price: number;
    media: {
        images: string[];
        videos: string[];
    };
    featured: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
    {
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            maxlength: [160, 'Product name cannot exceed 160 characters'],
        },
        brand: {
            type: String,
            required: [true, 'Brand is required'],
            trim: true,
            maxlength: [80, 'Brand cannot exceed 80 characters'],
        },
        category: {
            type: String,
            enum: {
                values: PRODUCT_CATEGORIES,
                message: 'Category must be Laptop, Accessory, Phone, or Tablet',
            },
            required: [true, 'Category is required'],
        },
        description: {
            type: String,
            default: '',
            trim: true,
            maxlength: [4000, 'Description cannot exceed 4000 characters'],
        },
        specifications: {
            processor: { type: String, trim: true },
            ram: { type: String, trim: true },
            storage: { type: String, trim: true },
            display: { type: String, trim: true },
            gpu: { type: String, trim: true },
            battery: { type: String, trim: true },
            weight: { type: String, trim: true },
            os: { type: String, trim: true },
            ports: { type: String, trim: true },
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price must be zero or positive'],
        },
        media: {
            images: { type: [String], default: [] },
            videos: { type: [String], default: [] },
        },
        featured: { type: Boolean, default: false },
    },
    {
        timestamps: true,
    }
);

ProductSchema.index({ category: 1, createdAt: -1 });
ProductSchema.index({ brand: 1 });
ProductSchema.index({ featured: 1, createdAt: -1 });
ProductSchema.index({ price: 1 });

export default mongoose.model<IProduct>('Product', ProductSchema);
