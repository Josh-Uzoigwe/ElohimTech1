'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Search, X } from 'lucide-react';
import { Header, ProductCard, Footer, WhatsAppButton } from '@/components';
import { productsApi, ProductQueryParams, extractErrorMessage } from '@/lib/api';
import { PRODUCT_CATEGORIES, type Product } from '@/types';
import styles from './page.module.css';

const DEFAULT_BRANDS = ['Apple', 'ASUS', 'HP', 'Dell', 'Lenovo', 'Logitech', 'Anker', 'Elohimtech'];

interface FilterState {
    brand: string;
    category: string;
    minPrice: string;
    maxPrice: string;
    availability: string;
    search: string;
}

function ProductsCatalogContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [products, setProducts] = useState<Product[]>([]);
    const [knownBrands, setKnownBrands] = useState<string[]>(DEFAULT_BRANDS);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    const urlFilters = useMemo<FilterState>(
        () => ({
            brand: searchParams.get('brand') || '',
            category: searchParams.get('category') || '',
            minPrice: searchParams.get('minPrice') || '',
            maxPrice: searchParams.get('maxPrice') || '',
            availability: searchParams.get('availability') || '',
            search: searchParams.get('search') || '',
        }),
        [searchParams]
    );

    const [draftFilters, setDraftFilters] = useState<FilterState>(urlFilters);
    const [appliedFilters, setAppliedFilters] = useState<FilterState>(urlFilters);

    // Sync local filter state when URL query changes (e.g. Header/Footer links)
    useEffect(() => {
        setDraftFilters(urlFilters);
        setAppliedFilters(urlFilters);
    }, [urlFilters]);

    // Discover all brands once on mount so Admin-added brands show up in the dropdown
    useEffect(() => {
        productsApi
            .getAll()
            .then((res) => {
                const dynamicBrands = Array.from(
                    new Set([...DEFAULT_BRANDS, ...res.data.map((p) => p.brand).filter(Boolean)])
                ).sort((a, b) => a.localeCompare(b));
                setKnownBrands(dynamicBrands);
            })
            .catch(() => undefined);
    }, []);

    // Fetch products whenever appliedFilters change
    useEffect(() => {
        let cancelled = false;

        const fetchProducts = async () => {
            setLoading(true);
            setErrorMessage('');
            try {
                const params: ProductQueryParams = {};
                if (appliedFilters.brand) params.brand = appliedFilters.brand;
                if (appliedFilters.category) params.category = appliedFilters.category;
                if (appliedFilters.availability) params.availability = appliedFilters.availability;
                if (appliedFilters.search.trim()) params.search = appliedFilters.search.trim();
                if (appliedFilters.minPrice !== '') params.minPrice = Number(appliedFilters.minPrice);
                if (appliedFilters.maxPrice !== '') params.maxPrice = Number(appliedFilters.maxPrice);

                const response = await productsApi.getAll(params);
                if (!cancelled) {
                    setProducts(response.data);
                }
            } catch (error) {
                if (!cancelled) {
                    setErrorMessage(extractErrorMessage(error, 'Failed to load products'));
                    setProducts([]);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void fetchProducts();
        return () => {
            cancelled = true;
        };
    }, [appliedFilters]);

    const pushFiltersToUrl = (nextFilters: FilterState) => {
        const query = new URLSearchParams();
        if (nextFilters.category) query.set('category', nextFilters.category);
        if (nextFilters.brand) query.set('brand', nextFilters.brand);
        if (nextFilters.availability) query.set('availability', nextFilters.availability);
        if (nextFilters.minPrice) query.set('minPrice', nextFilters.minPrice);
        if (nextFilters.maxPrice) query.set('maxPrice', nextFilters.maxPrice);
        if (nextFilters.search.trim()) query.set('search', nextFilters.search.trim());

        const qs = query.toString();
        router.replace(qs ? `/products?${qs}` : '/products', { scroll: false });
    };

    const applyFilters = (override?: Partial<FilterState>) => {
        const next = { ...draftFilters, ...override };
        if (
            next.minPrice !== '' &&
            next.maxPrice !== '' &&
            Number(next.minPrice) > Number(next.maxPrice)
        ) {
            setErrorMessage('Minimum price cannot exceed maximum price.');
            return;
        }
        setErrorMessage('');
        setDraftFilters(next);
        setAppliedFilters(next);
        pushFiltersToUrl(next);
        setShowFilters(false);
    };

    const clearFilters = () => {
        const empty: FilterState = {
            brand: '',
            category: '',
            minPrice: '',
            maxPrice: '',
            availability: '',
            search: '',
        };
        setErrorMessage('');
        setDraftFilters(empty);
        setAppliedFilters(empty);
        router.replace('/products', { scroll: false });
    };

    const activeFilterCount = Object.values(appliedFilters).filter((v) => v.trim() !== '').length;

    const formatCategoryLabel = (cat: string) =>
        cat === 'Accessory' ? 'Accessories' : `${cat}s`;

    return (
        <main className={styles.main}>
            <div className={styles.container}>
                {/* Page Header */}
                <motion.div
                    className={styles.pageHeader}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className={styles.pageTitle}>
                        {appliedFilters.category ? formatCategoryLabel(appliedFilters.category) : 'All'}{' '}
                        <span className={styles.gradientText}>Catalog</span>
                    </h1>
                    <p className={styles.pageDescription}>
                        Browse verified gadgets with real-time unit availability
                    </p>
                </motion.div>

                {/* Inline Search Bar */}
                <form
                    className={styles.catalogSearchForm}
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilters();
                    }}
                >
                    <Search size={18} className={styles.catalogSearchIcon} />
                    <input
                        type="search"
                        value={draftFilters.search}
                        onChange={(e) => setDraftFilters((prev) => ({ ...prev, search: e.target.value }))}
                        placeholder="Search by model, brand, processor, or specs..."
                        className={styles.catalogSearchInput}
                        aria-label="Search catalog"
                    />
                    {draftFilters.search && (
                        <button
                            type="button"
                            className={styles.clearSearchButton}
                            onClick={() => applyFilters({ search: '' })}
                            aria-label="Clear search"
                        >
                            <X size={16} />
                        </button>
                    )}
                    <button type="submit" className={styles.catalogSearchButton}>
                        Search
                    </button>
                </form>

                {/* Filter Bar */}
                <div className={styles.filterBar}>
                    <span className={styles.resultCount}>
                        {loading
                            ? 'Loading inventory...'
                            : `${products.length} ${products.length === 1 ? 'product' : 'products'} found`}
                    </span>

                    <div className={styles.filterActions}>
                        {/* Quick Category Filters */}
                        <div className={styles.quickFilters}>
                            <button
                                type="button"
                                className={`${styles.quickFilter} ${appliedFilters.category === '' ? styles.active : ''}`}
                                onClick={() => applyFilters({ category: '' })}
                            >
                                All
                            </button>
                            {PRODUCT_CATEGORIES.map((cat) => (
                                <button
                                    type="button"
                                    key={cat}
                                    className={`${styles.quickFilter} ${appliedFilters.category === cat ? styles.active : ''}`}
                                    onClick={() =>
                                        applyFilters({ category: appliedFilters.category === cat ? '' : cat })
                                    }
                                >
                                    {formatCategoryLabel(cat)}
                                </button>
                            ))}
                        </div>

                        {/* Filter Toggle Button */}
                        <button
                            type="button"
                            className={styles.filterButton}
                            onClick={() => setShowFilters((prev) => !prev)}
                            aria-expanded={showFilters}
                        >
                            <Filter size={18} />
                            Filters
                            {activeFilterCount > 0 && (
                                <span className={styles.filterBadge}>{activeFilterCount}</span>
                            )}
                        </button>
                    </div>
                </div>

                {/* Expandable Filter Panel (unmounted when closed so hidden inputs aren't tabbable) */}
                <AnimatePresence initial={false}>
                    {showFilters && (
                        <motion.div
                            className={styles.filterPanel}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                        >
                            <div className={styles.filterGrid}>
                                {/* Brand Filter */}
                                <div className={styles.filterGroup}>
                                    <label htmlFor="filter-brand" className={styles.filterLabel}>
                                        Brand
                                    </label>
                                    <select
                                        id="filter-brand"
                                        value={draftFilters.brand}
                                        onChange={(e) =>
                                            setDraftFilters((prev) => ({ ...prev, brand: e.target.value }))
                                        }
                                        className={styles.filterSelect}
                                    >
                                        <option value="">All Brands</option>
                                        {knownBrands.map((brand) => (
                                            <option key={brand} value={brand}>
                                                {brand}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Category Filter */}
                                <div className={styles.filterGroup}>
                                    <label htmlFor="filter-category" className={styles.filterLabel}>
                                        Category
                                    </label>
                                    <select
                                        id="filter-category"
                                        value={draftFilters.category}
                                        onChange={(e) =>
                                            setDraftFilters((prev) => ({ ...prev, category: e.target.value }))
                                        }
                                        className={styles.filterSelect}
                                    >
                                        <option value="">All Categories</option>
                                        {PRODUCT_CATEGORIES.map((cat) => (
                                            <option key={cat} value={cat}>
                                                {formatCategoryLabel(cat)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Availability Filter */}
                                <div className={styles.filterGroup}>
                                    <label htmlFor="filter-availability" className={styles.filterLabel}>
                                        Availability
                                    </label>
                                    <select
                                        id="filter-availability"
                                        value={draftFilters.availability}
                                        onChange={(e) =>
                                            setDraftFilters((prev) => ({ ...prev, availability: e.target.value }))
                                        }
                                        className={styles.filterSelect}
                                    >
                                        <option value="">Any Status</option>
                                        <option value="available">In Stock Now</option>
                                        <option value="coming_soon">Coming Soon</option>
                                    </select>
                                </div>

                                {/* Min Price */}
                                <div className={styles.filterGroup}>
                                    <label htmlFor="filter-min-price" className={styles.filterLabel}>
                                        Min Price (₦)
                                    </label>
                                    <input
                                        id="filter-min-price"
                                        type="number"
                                        min="0"
                                        value={draftFilters.minPrice}
                                        onChange={(e) =>
                                            setDraftFilters((prev) => ({ ...prev, minPrice: e.target.value }))
                                        }
                                        placeholder="0"
                                        className={styles.filterInput}
                                    />
                                </div>

                                {/* Max Price */}
                                <div className={styles.filterGroup}>
                                    <label htmlFor="filter-max-price" className={styles.filterLabel}>
                                        Max Price (₦)
                                    </label>
                                    <input
                                        id="filter-max-price"
                                        type="number"
                                        min="0"
                                        value={draftFilters.maxPrice}
                                        onChange={(e) =>
                                            setDraftFilters((prev) => ({ ...prev, maxPrice: e.target.value }))
                                        }
                                        placeholder="Any"
                                        className={styles.filterInput}
                                    />
                                </div>
                            </div>

                            <div className={styles.filterButtons}>
                                <button type="button" className={styles.clearButton} onClick={clearFilters}>
                                    Clear All
                                </button>
                                <button
                                    type="button"
                                    className={styles.applyButton}
                                    onClick={() => applyFilters()}
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {errorMessage && (
                    <div className={styles.errorBanner} role="alert">
                        {errorMessage}
                    </div>
                )}

                {/* Products Grid */}
                {loading ? (
                    <div className={styles.loadingGrid}>
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className={styles.skeletonCard} />
                        ))}
                    </div>
                ) : products.length > 0 ? (
                    <div className={styles.productGrid}>
                        {products.map((product, index) => (
                            <ProductCard key={product._id} product={product} index={index} />
                        ))}
                    </div>
                ) : (
                    <div className={styles.emptyState}>
                        <p>No products found matching your current search or filters.</p>
                        <button type="button" className={styles.clearButton} onClick={clearFilters}>
                            Reset Filters
                        </button>
                    </div>
                )}
            </div>
        </main>
    );
}

export default function ProductsPage() {
    return (
        <>
            <Header />
            <Suspense
                fallback={
                    <main className={styles.main}>
                        <div className={styles.container}>
                            <div className={styles.loadingGrid}>
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className={styles.skeletonCard} />
                                ))}
                            </div>
                        </div>
                    </main>
                }
            >
                <ProductsCatalogContent />
            </Suspense>
            <Footer />
            <WhatsAppButton variant="floating" />
        </>
    );
}
