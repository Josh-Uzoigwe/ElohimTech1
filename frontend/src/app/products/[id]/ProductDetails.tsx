'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Clock, XCircle, Copy, Play } from 'lucide-react';
import Link from 'next/link';
import { Header, Footer, WhatsAppButton } from '@/components';
import { productsApi } from '@/lib/api';
import { formatNaira, type Product, type ProductUnitSummary } from '@/types';
import styles from './page.module.css';

interface MediaSlide {
    type: 'image' | 'video';
    url: string;
}

export default function ProductDetailsClient() {
    const params = useParams();
    const productId = typeof params?.id === 'string' ? params.id : '';

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedUnit, setSelectedUnit] = useState<ProductUnitSummary | null>(null);
    const [copiedTag, setCopiedTag] = useState<string | null>(null);
    const [activeSlideIndex, setActiveSlideIndex] = useState(0);
    const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

    useEffect(() => {
        if (!productId) {
            setLoading(false);
            return;
        }

        let cancelled = false;

        const fetchProduct = async () => {
            setLoading(true);
            try {
                const response = await productsApi.getById(productId);
                if (cancelled) return;
                setProduct(response.data);
                setActiveSlideIndex(0);
                const availableUnit = response.data.units?.find((u) => u.status === 'available') || null;
                setSelectedUnit(availableUnit);
            } catch (error) {
                console.error('Failed to fetch product:', error);
                if (!cancelled) {
                    setProduct(null);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void fetchProduct();
        return () => {
            cancelled = true;
        };
    }, [productId]);

    const slides = useMemo<MediaSlide[]>(() => {
        if (!product) return [];
        const imgs: MediaSlide[] = (product.media?.images || [])
            .filter((url) => Boolean(url) && !failedImages[url])
            .map((url) => ({ type: 'image', url }));
        const vids: MediaSlide[] = (product.media?.videos || [])
            .filter(Boolean)
            .map((url) => ({ type: 'video', url }));
        return [...imgs, ...vids];
    }, [product, failedImages]);

    const activeSlide = slides[activeSlideIndex] || slides[0] || null;

    const copyTag = async (tag: string) => {
        try {
            await navigator.clipboard.writeText(tag);
            setCopiedTag(tag);
            setTimeout(() => setCopiedTag(null), 2000);
        } catch {
            // Clipboard API may fail in insecure HTTP contexts; ignore gracefully
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'available':
                return <Check size={14} />;
            case 'coming_soon':
                return <Clock size={14} />;
            default:
                return <XCircle size={14} />;
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'available':
                return 'Available';
            case 'coming_soon':
                return 'Coming Soon';
            default:
                return 'Sold';
        }
    };

    if (loading) {
        return (
            <>
                <Header />
                <main className={styles.main}>
                    <div className={styles.container}>
                        <div className={styles.loading}>Loading product details...</div>
                    </div>
                </main>
                <Footer />
            </>
        );
    }

    if (!product) {
        return (
            <>
                <Header />
                <main className={styles.main}>
                    <div className={styles.container}>
                        <div className={styles.notFound}>
                            <h1>Product Not Found</h1>
                            <p className={styles.notFoundDesc}>
                                This product may have been sold out or removed from our catalog.
                            </p>
                            <Link href="/products" className={styles.backButton}>
                                <ArrowLeft size={18} />
                                Back to Catalog
                            </Link>
                        </div>
                    </div>
                </main>
                <Footer />
            </>
        );
    }

    const availableUnits = product.units?.filter((u) => u.status === 'available') || [];
    const comingSoonUnits = product.units?.filter((u) => u.status === 'coming_soon') || [];
    const specEntries = Object.entries(product.specifications || {}).filter(
        ([, val]) => typeof val === 'string' && val.trim() !== ''
    );

    const availabilityClass =
        availableUnits.length > 0
            ? styles.availabilityAvailable
            : comingSoonUnits.length > 0
                ? styles.availabilityComingSoon
                : styles.availabilityOut;

    return (
        <>
            <Header />
            <main className={styles.main}>
                <div className={styles.container}>
                    {/* Breadcrumb */}
                    <Link href="/products" className={styles.breadcrumb}>
                        <ArrowLeft size={18} />
                        Back to Products
                    </Link>

                    <div className={styles.productGrid}>
                        {/* Product Media Gallery */}
                        <motion.div
                            className={styles.imageSection}
                            initial={{ opacity: 0, x: -24 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.45 }}
                        >
                            <div className={styles.mainImage}>
                                {activeSlide ? (
                                    activeSlide.type === 'video' ? (
                                        <video
                                            key={activeSlide.url}
                                            src={activeSlide.url}
                                            controls
                                            className={styles.productVideo}
                                        />
                                    ) : (
                                        <Image
                                            src={activeSlide.url}
                                            alt={product.name}
                                            width={800}
                                            height={600}
                                            className={styles.productImage}
                                            onError={() =>
                                                setFailedImages((prev) => ({ ...prev, [activeSlide.url]: true }))
                                            }
                                        />
                                    )
                                ) : (
                                    <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                        <rect x="50" y="20" width="300" height="180" rx="8" fill="#1a1a24" stroke="url(#screenGradient2)" strokeWidth="2" />
                                        <rect x="60" y="30" width="280" height="160" rx="4" fill="#0a0a0f" />
                                        <rect x="75" y="50" width="100" height="12" rx="2" fill="#6366f1" opacity="0.6" />
                                        <rect x="75" y="70" width="180" height="8" rx="2" fill="#2a2a3d" />
                                        <rect x="75" y="85" width="150" height="8" rx="2" fill="#2a2a3d" />
                                        <rect x="75" y="100" width="200" height="8" rx="2" fill="#2a2a3d" />
                                        <rect x="75" y="130" width="80" height="30" rx="4" fill="url(#buttonGradient2)" />
                                        <path d="M30 200 L50 200 Q50 210 60 210 L340 210 Q350 210 350 200 L370 200 L380 220 Q380 230 370 230 L30 230 Q20 230 20 220 Z" fill="#1a1a24" stroke="#2a2a3d" strokeWidth="1" />
                                        <rect x="100" y="213" width="200" height="4" rx="2" fill="#2a2a3d" />
                                        <defs>
                                            <linearGradient id="screenGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#6366f1" />
                                                <stop offset="100%" stopColor="#8b5cf6" />
                                            </linearGradient>
                                            <linearGradient id="buttonGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#6366f1" />
                                                <stop offset="100%" stopColor="#a855f7" />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                )}
                                <div className={styles.brandBadge}>{product.brand}</div>
                            </div>

                            {slides.length > 1 && (
                                <div className={styles.thumbnailStrip} role="tablist" aria-label="Product media gallery">
                                    {slides.map((slide, idx) => (
                                        <button
                                            type="button"
                                            key={`${slide.type}-${slide.url}`}
                                            className={`${styles.thumbnailButton} ${idx === activeSlideIndex ? styles.activeThumbnail : ''}`}
                                            onClick={() => setActiveSlideIndex(idx)}
                                            aria-label={`View ${slide.type} ${idx + 1}`}
                                            aria-selected={idx === activeSlideIndex}
                                            role="tab"
                                        >
                                            {slide.type === 'video' ? (
                                                <span className={styles.videoThumb}>
                                                    <Play size={18} />
                                                    <span>Video</span>
                                                </span>
                                            ) : (
                                                <Image
                                                    src={slide.url}
                                                    alt=""
                                                    width={80}
                                                    height={64}
                                                    className={styles.thumbnailImg}
                                                />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </motion.div>

                        {/* Product Info */}
                        <motion.div
                            className={styles.infoSection}
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.45, delay: 0.1 }}
                        >
                            <span className={styles.category}>{product.category}</span>
                            <h1 className={styles.productName}>{product.name}</h1>
                            {product.description && <p className={styles.description}>{product.description}</p>}

                            <div className={styles.priceSection}>
                                <span className={styles.price}>{formatNaira(product.price)}</span>
                                <span className={`${styles.availability} ${availabilityClass}`}>
                                    {availableUnits.length > 0 ? (
                                        <>
                                            <Check size={16} /> {availableUnits.length}{' '}
                                            {availableUnits.length === 1 ? 'unit' : 'units'} available
                                        </>
                                    ) : comingSoonUnits.length > 0 ? (
                                        <>
                                            <Clock size={16} /> Coming Soon
                                        </>
                                    ) : (
                                        <>
                                            <XCircle size={16} /> Out of Stock
                                        </>
                                    )}
                                </span>
                            </div>

                            {/* Unit Tags (sibling buttons — no invalid <button> inside <button>!) */}
                            {product.units && product.units.length > 0 && (
                                <div className={styles.unitsSection}>
                                    <h3 className={styles.unitsTitle}>Physical Unit Tags</h3>
                                    <p className={styles.unitsSubtitle}>Select an available unit tag to order</p>
                                    <div className={styles.unitsTags}>
                                        {product.units.map((unit) => {
                                            const isSelected = selectedUnit?.tag === unit.tag;
                                            const isAvailable = unit.status === 'available';

                                            return (
                                                <div
                                                    key={unit.id}
                                                    className={`${styles.unitTag} ${styles[unit.status]} ${isSelected ? styles.selected : ''}`}
                                                >
                                                    <button
                                                        type="button"
                                                        className={styles.unitSelectButton}
                                                        onClick={() => isAvailable && setSelectedUnit(unit)}
                                                        disabled={!isAvailable}
                                                        aria-pressed={isSelected}
                                                    >
                                                        <span className={styles.tagCode}>{unit.tag}</span>
                                                        <span className={styles.tagStatus}>
                                                            {getStatusIcon(unit.status)}
                                                            {getStatusText(unit.status)}
                                                        </span>
                                                    </button>
                                                    {isAvailable && (
                                                        <button
                                                            type="button"
                                                            className={styles.copyButton}
                                                            onClick={() => void copyTag(unit.tag)}
                                                            title={`Copy tag ${unit.tag}`}
                                                            aria-label={`Copy unit tag ${unit.tag}`}
                                                        >
                                                            {copiedTag === unit.tag ? (
                                                                <Check size={14} />
                                                            ) : (
                                                                <Copy size={14} />
                                                            )}
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Order Button */}
                            <div className={styles.orderSection}>
                                <WhatsAppButton
                                    productName={product.name}
                                    category={product.category}
                                    unitTag={selectedUnit?.tag}
                                />
                                <p className={styles.orderNote}>
                                    {selectedUnit
                                        ? `Selected unit tag: ${selectedUnit.tag} — Click above to order via WhatsApp`
                                        : 'No available unit selected — contact us on WhatsApp for restock or reservation'}
                                </p>
                            </div>
                        </motion.div>
                    </div>

                    {/* Specifications */}
                    {specEntries.length > 0 && (
                        <motion.section
                            className={styles.specsSection}
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45, delay: 0.2 }}
                        >
                            <h2 className={styles.specsTitle}>Technical Specifications</h2>
                            <div className={styles.specsGrid}>
                                {specEntries.map(([key, value]) => (
                                    <div key={key} className={styles.specItem}>
                                        <span className={styles.specLabel}>
                                            {key === 'os'
                                                ? 'Operating System'
                                                : key === 'gpu'
                                                    ? 'Graphics (GPU)'
                                                    : key === 'ram'
                                                        ? 'Memory (RAM)'
                                                        : key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                                        </span>
                                        <span className={styles.specValue}>{value}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.section>
                    )}
                </div>
            </main>
            <Footer />
            <WhatsAppButton variant="floating" />
        </>
    );
}
