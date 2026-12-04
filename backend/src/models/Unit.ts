import crypto from 'crypto';
import mongoose, { Schema, Document } from 'mongoose';

export const UNIT_STATUSES = ['available', 'taken', 'coming_soon'] as const;
export type UnitStatus = (typeof UNIT_STATUSES)[number];

export interface IUnit extends Document {
    productId: mongoose.Types.ObjectId;
    uniqueTag: string;
    status: UnitStatus;
    createdAt: Date;
    updatedAt: Date;
}

// Cryptographically random 6-character uppercase alphanumeric tag
export function generateUniqueTag(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let tag = '';
    for (let i = 0; i < 6; i++) {
        tag += chars.charAt(crypto.randomInt(0, chars.length));
    }
    return tag;
}

const UnitSchema = new Schema<IUnit>(
    {
        productId: {
            type: Schema.Types.ObjectId,
            ref: 'Product',
            required: [true, 'Product ID is required'],
        },
        uniqueTag: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
        },
        status: {
            type: String,
            enum: {
                values: UNIT_STATUSES,
                message: 'Status must be available, taken, or coming_soon',
            },
            default: 'available',
        },
    },
    {
        timestamps: true,
    }
);

UnitSchema.index({ productId: 1, status: 1 });

// Generate and guarantee a collision-free uniqueTag prior to validation
UnitSchema.pre('validate', async function (next) {
    try {
        if (!this.uniqueTag) {
            const UnitModel = mongoose.model<IUnit>('Unit');
            const maxAttempts = 15;
            for (let attempt = 0; attempt < maxAttempts; attempt++) {
                const candidate = generateUniqueTag();
                const exists = await UnitModel.exists({ uniqueTag: candidate });
                if (!exists) {
                    this.uniqueTag = candidate;
                    break;
                }
            }
            if (!this.uniqueTag) {
                return next(new Error('Failed to generate a unique unit tag after multiple attempts'));
            }
        }
        next();
    } catch (error) {
        next(error as Error);
    }
});

export default mongoose.model<IUnit>('Unit', UnitSchema);
