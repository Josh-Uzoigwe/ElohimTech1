export const PRODUCT_CATEGORIES = ['Laptop', 'Accessory', 'Phone', 'Tablet'] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export type UnitStatus = 'available' | 'taken' | 'coming_soon';
export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface ProductSpecifications {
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

export interface UnitCounts {
    total: number;
    available: number;
    comingSoon: number;
    taken: number;
}

export interface ProductUnitSummary {
    id: string;
    tag: string;
    status: UnitStatus;
}

export interface Product {
    _id: string;
    name: string;
    brand: string;
    category: ProductCategory;
    description: string;
    specifications: ProductSpecifications;
    price: number;
    media: {
        images: string[];
        videos: string[];
    };
    featured: boolean;
    unitCounts?: UnitCounts;
    units?: ProductUnitSummary[];
    createdAt?: string;
    updatedAt?: string;
}

export interface ProductPayload {
    name: string;
    brand: string;
    category: ProductCategory;
    description: string;
    price: number;
    specifications?: ProductSpecifications;
    media?: {
        images: string[];
        videos: string[];
    };
    featured?: boolean;
}

export interface AdminUnit {
    _id: string;
    uniqueTag: string;
    status: UnitStatus;
    productId: {
        _id: string;
        name: string;
        brand: string;
        price: number;
    } | null;
    createdAt?: string;
}

export interface Order {
    _id: string;
    receiptId: string;
    unitTag: string;
    productName: string;
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    price: number;
    status: OrderStatus;
    notes?: string;
    createdAt: string;
}

export interface Receipt {
    receiptId: string;
    productName: string;
    unitTag: string;
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    price: number;
    date: string;
    status: OrderStatus;
}

export function formatNaira(price: number): string {
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(Number.isFinite(price) ? price : 0);
}
