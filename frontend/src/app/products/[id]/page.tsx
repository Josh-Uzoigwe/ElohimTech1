import ProductDetailsClient from './ProductDetails';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Required for static export: fetch known product IDs at build time.
// If the backend API is unavailable during build, falls back to an empty
// array so the build can still succeed.
export async function generateStaticParams() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (!response.ok) return [];
        const products = await response.json();
        return products.map((product: { _id: string }) => ({
            id: product._id,
        }));
    } catch {
        console.warn('[build] Backend API unavailable — no product pages will be pre-rendered.');
        return [];
    }
}

// Do not produce a 404 for product IDs that were not pre-rendered.
// Instead, the client component will fetch and render on the fly.
export const dynamicParams = false;

export default function ProductDetailsPage() {
    return <ProductDetailsClient />;
}
