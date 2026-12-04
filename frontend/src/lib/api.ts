import axios from 'axios';
import type {
    Product,
    ProductPayload,
    AdminUnit,
    Order,
    OrderStatus,
    Receipt,
    UnitStatus,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Attach auth token on client requests
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('adminToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Handle expired/invalid admin sessions automatically
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (typeof window !== 'undefined' && error?.response?.status === 401) {
            const requestUrl: string = error?.config?.url || '';
            const isCredentialCheck =
                requestUrl.includes('/auth/login') || requestUrl.includes('/auth/change-password');

            if (!isCredentialCheck && window.location.pathname.startsWith('/admin/')) {
                localStorage.removeItem('adminToken');
                localStorage.removeItem('adminInfo');
                window.location.replace('/admin');
            }
        }
        return Promise.reject(error);
    }
);

export function extractErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
    if (axios.isAxiosError(error)) {
        const msg = error.response?.data?.message;
        if (typeof msg === 'string' && msg.trim()) {
            return msg;
        }
    }
    if (error instanceof Error && error.message) {
        return error.message;
    }
    return fallback;
}

export interface ProductQueryParams {
    brand?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    availability?: string;
    search?: string;
    featured?: boolean;
}

// Products API
export const productsApi = {
    getAll: (params?: ProductQueryParams) => api.get<Product[]>('/products', { params }),

    getFeatured: () => api.get<Product[]>('/products/featured'),

    getById: (id: string) => api.get<Product>(`/products/${id}`),

    create: (data: ProductPayload) => api.post<Product>('/products', data),

    update: (id: string, data: Partial<ProductPayload>) => api.put<Product>(`/products/${id}`, data),

    delete: (id: string) => api.delete<{ message: string }>(`/products/${id}`),
};

// Units API
export const unitsApi = {
    getAll: (status?: UnitStatus) => api.get<AdminUnit[]>('/units', { params: status ? { status } : undefined }),

    getByTag: (tag: string) => api.get(`/units/tag/${encodeURIComponent(tag)}`),

    getByProduct: (productId: string) => api.get<AdminUnit[]>(`/units/product/${productId}`),

    create: (data: { productId: string; status?: UnitStatus }) =>
        api.post<{ id: string; tag: string; status: UnitStatus; productName: string }>('/units', data),

    updateStatus: (tag: string, status: UnitStatus) =>
        api.patch<{ id: string; tag: string; status: UnitStatus }>(`/units/${encodeURIComponent(tag)}`, { status }),

    delete: (tag: string) => api.delete<{ message: string }>(`/units/${encodeURIComponent(tag)}`),
};

// Orders API
export const ordersApi = {
    getAll: (status?: OrderStatus) => api.get<Order[]>('/orders', { params: status ? { status } : undefined }),

    confirmSale: (data: {
        unitTag: string;
        customerName: string;
        customerPhone?: string;
        customerEmail?: string;
        notes?: string;
    }) => api.post<{ message: string; receipt: Receipt }>('/orders/confirm', data),

    getReceipt: (receiptId: string) => api.get<Receipt>(`/orders/receipt/${encodeURIComponent(receiptId)}`),

    updateStatus: (receiptId: string, status: OrderStatus) =>
        api.patch<Order>(`/orders/${encodeURIComponent(receiptId)}`, { status }),
};

// Auth API
export const authApi = {
    login: (email: string, password: string) =>
        api.post<{ token: string; admin: { id: string; email: string; name: string } }>('/auth/login', {
            email,
            password,
        }),

    getProfile: () => api.get<{ _id: string; email: string; name: string }>('/auth/profile'),

    changePassword: (currentPassword: string, newPassword: string) =>
        api.post<{ message: string }>('/auth/change-password', { currentPassword, newPassword }),
};

// Media API
export const mediaApi = {
    getProductMedia: (productId: string) =>
        api.get<{ productId: string; productName: string; images: string[]; videos: string[] }>(`/media/${productId}`),

    upload: (productId: string, file: File, mediaType: 'image' | 'video' = 'image') => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('productId', productId);
        formData.append('mediaType', mediaType);
        return api.post<{ message: string; url: string; publicId: string; mediaType: 'image' | 'video' }>(
            '/media/upload',
            formData,
            {
                headers: { 'Content-Type': 'multipart/form-data' },
            }
        );
    },

    delete: (productId: string, url: string, mediaType: 'image' | 'video' = 'image') =>
        api.delete<{ message: string }>('/media', { data: { productId, url, mediaType } }),
};

export default api;
