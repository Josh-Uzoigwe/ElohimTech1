import { Request, Response, NextFunction } from 'express';
import mongoose, { FilterQuery } from 'mongoose';
import { Unit, Product, UNIT_STATUSES, IUnit, UnitStatus } from '../models';

// Create new unit/tag for a product
export const createUnit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { productId, status } = req.body ?? {};

        if (typeof productId !== 'string' || !mongoose.isValidObjectId(productId)) {
            res.status(400).json({ message: 'Valid productId is required' });
            return;
        }

        const desiredStatus: UnitStatus = status ? (String(status).trim() as UnitStatus) : 'available';
        if (!UNIT_STATUSES.includes(desiredStatus)) {
            res.status(400).json({ message: 'Invalid unit status' });
            return;
        }

        const product = await Product.findById(productId);
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        const unit = new Unit({
            productId: product._id,
            status: desiredStatus,
        });

        await unit.save();

        res.status(201).json({
            id: unit._id,
            tag: unit.uniqueTag,
            status: unit.status,
            productName: product.name,
        });
    } catch (error) {
        next(error);
    }
};

// Get units for a product
export const getProductUnits = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { productId } = req.params;
        if (!mongoose.isValidObjectId(productId)) {
            res.status(400).json({ message: 'Invalid product ID' });
            return;
        }

        const units = await Unit.find({ productId })
            .populate('productId', 'name brand price')
            .sort({ createdAt: 1 });
        res.json(units);
    } catch (error) {
        next(error);
    }
};

// Update unit status
export const updateUnitStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { status } = req.body ?? {};
        const { tag } = req.params;

        if (typeof tag !== 'string' || !tag.trim()) {
            res.status(400).json({ message: 'Unit tag is required' });
            return;
        }

        if (typeof status !== 'string' || !UNIT_STATUSES.includes(status as UnitStatus)) {
            res.status(400).json({ message: 'Status must be available, coming_soon, or taken' });
            return;
        }

        if (status === 'taken') {
            res.status(400).json({
                message: 'Use Confirm Sale to mark a unit as sold so a customer receipt is generated',
            });
            return;
        }

        const unit = await Unit.findOne({ uniqueTag: tag.trim().toUpperCase() });
        if (!unit) {
            res.status(404).json({ message: 'Unit not found' });
            return;
        }

        if (unit.status === 'taken') {
            res.status(400).json({
                message: 'Cannot directly modify a sold unit. Cancel the associated order first if needed.',
            });
            return;
        }

        unit.status = status as UnitStatus;
        await unit.save();

        res.json({
            id: unit._id,
            tag: unit.uniqueTag,
            status: unit.status,
        });
    } catch (error) {
        next(error);
    }
};

// Get unit by tag
export const getUnitByTag = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { tag } = req.params;
        if (typeof tag !== 'string' || !tag.trim()) {
            res.status(400).json({ message: 'Unit tag is required' });
            return;
        }

        const unit = await Unit.findOne({ uniqueTag: tag.trim().toUpperCase() })
            .populate('productId', 'name brand price media');

        if (!unit) {
            res.status(404).json({ message: 'Unit not found' });
            return;
        }

        res.json(unit);
    } catch (error) {
        next(error);
    }
};

// Delete unit
export const deleteUnit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { tag } = req.params;
        if (typeof tag !== 'string' || !tag.trim()) {
            res.status(400).json({ message: 'Unit tag is required' });
            return;
        }

        const unit = await Unit.findOne({ uniqueTag: tag.trim().toUpperCase() });
        if (!unit) {
            res.status(404).json({ message: 'Unit not found' });
            return;
        }

        if (unit.status === 'taken') {
            res.status(400).json({ message: 'Cannot delete a unit that has already been sold' });
            return;
        }

        await unit.deleteOne();
        res.json({ message: 'Unit deleted' });
    } catch (error) {
        next(error);
    }
};

// Get all units (admin)
export const getAllUnits = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { status } = req.query;
        const filter: FilterQuery<IUnit> = {};
        if (typeof status === 'string' && status.trim()) {
            if (!UNIT_STATUSES.includes(status.trim() as UnitStatus)) {
                res.status(400).json({ message: 'Invalid unit status filter' });
                return;
            }
            filter.status = status.trim() as UnitStatus;
        }

        const units = await Unit.find(filter)
            .populate('productId', 'name brand price')
            .sort({ createdAt: -1 });

        res.json(units);
    } catch (error) {
        next(error);
    }
};
