import { Request, Response, NextFunction } from 'express';
import { FilterQuery } from 'mongoose';
import { Order, Unit, Product, ORDER_STATUSES, IOrder, OrderStatus } from '../models';

function maskPhone(phone?: string): string | undefined {
    if (!phone) return undefined;
    const trimmed = phone.trim();
    if (trimmed.length <= 4) return '****';
    return `${'*'.repeat(Math.max(4, trimmed.length - 4))}${trimmed.slice(-4)}`;
}

function maskEmail(email?: string): string | undefined {
    if (!email) return undefined;
    const [local, domain] = email.split('@');
    if (!local || !domain) return undefined;
    const visible = local.slice(0, 1);
    return `${visible}***@${domain}`;
}

// Confirm sale and create receipt (atomic against concurrent double-sales)
export const confirmSale = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { unitTag, customerName, customerPhone, customerEmail, notes } = req.body ?? {};

        if (typeof unitTag !== 'string' || !unitTag.trim()) {
            res.status(400).json({ message: 'Unit tag is required' });
            return;
        }

        if (typeof customerName !== 'string' || !customerName.trim()) {
            res.status(400).json({ message: 'Customer name is required' });
            return;
        }

        const normalizedTag = unitTag.trim().toUpperCase();

        // Atomically claim the unit ONLY if its status is currently 'available'
        const unit = await Unit.findOneAndUpdate(
            { uniqueTag: normalizedTag, status: 'available' },
            { $set: { status: 'taken' } },
            { new: true }
        );

        if (!unit) {
            const existing = await Unit.findOne({ uniqueTag: normalizedTag });
            if (!existing) {
                res.status(404).json({ message: 'Unit not found' });
                return;
            }
            res.status(409).json({
                message:
                    existing.status === 'taken'
                        ? 'Unit has already been sold'
                        : 'Unit is marked as coming soon and cannot be sold yet',
            });
            return;
        }

        try {
            const product = await Product.findById(unit.productId);
            if (!product) {
                await Unit.updateOne({ _id: unit._id }, { $set: { status: 'available' } });
                res.status(404).json({ message: 'Associated product not found' });
                return;
            }

            const order = new Order({
                unitTag: unit.uniqueTag,
                productName: product.name,
                customerName: customerName.trim(),
                customerPhone: typeof customerPhone === 'string' && customerPhone.trim() ? customerPhone.trim() : undefined,
                customerEmail: typeof customerEmail === 'string' && customerEmail.trim() ? customerEmail.trim() : undefined,
                price: product.price,
                notes: typeof notes === 'string' && notes.trim() ? notes.trim() : undefined,
                status: 'confirmed',
            });

            await order.save();

            res.status(201).json({
                message: 'Sale confirmed',
                receipt: {
                    receiptId: order.receiptId,
                    productName: order.productName,
                    unitTag: order.unitTag,
                    customerName: order.customerName,
                    price: order.price,
                    date: order.createdAt,
                    status: order.status,
                },
            });
        } catch (orderError) {
            // Roll back unit status if order creation failed
            await Unit.updateOne({ _id: unit._id }, { $set: { status: 'available' } });
            throw orderError;
        }
    } catch (error) {
        next(error);
    }
};

// Get receipt by ID (public — masks sensitive contact PII and omits internal admin notes)
export const getReceipt = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const rawId = req.params.id;
        if (typeof rawId !== 'string' || !rawId.trim()) {
            res.status(400).json({ message: 'Receipt ID is required' });
            return;
        }

        const normalizedReceiptId = rawId.trim().toUpperCase();
        const order = await Order.findOne({ receiptId: normalizedReceiptId });
        if (!order) {
            res.status(404).json({ message: 'Receipt not found' });
            return;
        }

        res.json({
            receiptId: order.receiptId,
            productName: order.productName,
            unitTag: order.unitTag,
            customerName: order.customerName,
            customerPhone: maskPhone(order.customerPhone),
            customerEmail: maskEmail(order.customerEmail),
            price: order.price,
            date: order.createdAt,
            status: order.status,
        });
    } catch (error) {
        next(error);
    }
};

// Get all orders (admin)
export const getOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { status } = req.query;
        const filter: FilterQuery<IOrder> = {};
        if (typeof status === 'string' && status.trim()) {
            if (!ORDER_STATUSES.includes(status.trim() as OrderStatus)) {
                res.status(400).json({ message: 'Invalid order status filter' });
                return;
            }
            filter.status = status.trim() as OrderStatus;
        }

        const orders = await Order.find(filter).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        next(error);
    }
};

// Update order status (admin)
export const updateOrderStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { status } = req.body ?? {};
        const receiptId = req.params.id?.trim().toUpperCase();

        if (!receiptId) {
            res.status(400).json({ message: 'Receipt ID is required' });
            return;
        }

        if (typeof status !== 'string' || !ORDER_STATUSES.includes(status as OrderStatus)) {
            res.status(400).json({ message: 'Invalid order status' });
            return;
        }

        const existingOrder = await Order.findOne({ receiptId });
        if (!existingOrder) {
            res.status(404).json({ message: 'Order not found' });
            return;
        }

        const previousStatus = existingOrder.status;
        const nextStatus = status as OrderStatus;

        // If re-activating a cancelled order, ensure the unit is still available
        if (previousStatus === 'cancelled' && nextStatus !== 'cancelled') {
            const reclaimed = await Unit.findOneAndUpdate(
                { uniqueTag: existingOrder.unitTag, status: 'available' },
                { $set: { status: 'taken' } },
                { new: true }
            );
            if (!reclaimed) {
                res.status(409).json({
                    message: 'Cannot reactivate order because the unit is no longer available',
                });
                return;
            }
        }

        existingOrder.status = nextStatus;
        await existingOrder.save();

        // If cancelling an active order, release the unit back to available inventory
        if (previousStatus !== 'cancelled' && nextStatus === 'cancelled') {
            await Unit.findOneAndUpdate(
                { uniqueTag: existingOrder.unitTag, status: 'taken' },
                { $set: { status: 'available' } }
            );
        }

        res.json(existingOrder);
    } catch (error) {
        next(error);
    }
};
