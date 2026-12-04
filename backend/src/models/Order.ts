import crypto from 'crypto';
import mongoose, { Schema, Document } from 'mongoose';

export const ORDER_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface IOrder extends Document {
    unitTag: string;
    productName: string;
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    price: number;
    receiptId: string;
    status: OrderStatus;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

function generateReceiptId(): string {
    return `RCP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

const OrderSchema = new Schema<IOrder>(
    {
        unitTag: {
            type: String,
            required: [true, 'Unit tag is required'],
            uppercase: true,
            trim: true,
        },
        productName: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
        },
        customerName: {
            type: String,
            required: [true, 'Customer name is required'],
            trim: true,
        },
        customerPhone: { type: String, trim: true },
        customerEmail: { type: String, lowercase: true, trim: true },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price cannot be negative'],
        },
        receiptId: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
        },
        status: {
            type: String,
            enum: {
                values: ORDER_STATUSES,
                message: 'Order status must be pending, confirmed, completed, or cancelled',
            },
            default: 'confirmed',
        },
        notes: { type: String, trim: true },
    },
    {
        timestamps: true,
    }
);

OrderSchema.index({ unitTag: 1 });
OrderSchema.index({ status: 1, createdAt: -1 });

OrderSchema.pre('validate', async function (next) {
    try {
        if (!this.receiptId) {
            const OrderModel = mongoose.model<IOrder>('Order');
            for (let attempt = 0; attempt < 10; attempt++) {
                const candidate = generateReceiptId();
                const exists = await OrderModel.exists({ receiptId: candidate });
                if (!exists) {
                    this.receiptId = candidate;
                    break;
                }
            }
            if (!this.receiptId) {
                return next(new Error('Failed to generate unique receipt ID'));
            }
        }
        next();
    } catch (error) {
        next(error as Error);
    }
});

export default mongoose.model<IOrder>('Order', OrderSchema);
