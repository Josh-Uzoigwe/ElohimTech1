'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/types';
import { formatNaira } from '@/types';
import styles from './ProductCard.module.css';

interface ProductCardProps {
    product: Product;
    index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);

    const getAvailabilityStatus = (): 'available' | 'coming_soon' | 'taken' => {
        if (!product.unitCounts) return 'taken';
        if (product.unitCounts.available > 0) return 'available';
        if (product.unitCounts.comingSoon > 0) return 'coming_soon';
        return 'taken';
    };

    const getAvailabilityText = (): string => {
        const status = getAvailabilityStatus();
        if (status === 'available') {
            const count = product.unitCounts?.available ?? 0;
            return `${count} ${count === 1 ? 'Unit' : 'Units'} Left`;
        }
        if (status === 'coming_soon') return 'Coming Soon';
        return 'Out of Stock';
    };

    const quickSpecs = [
        product.specifications?.processor,
        product.specifications?.ram,
        product.specifications?.storage,
        product.specifications?.battery,
        product.specifications?.ports,
    ]
        .filter((s): s is string => Boolean(s))
        .slice(0, 2);

    const imageUrl = product.media?.images?.[0];
    const hasImage = Boolean(imageUrl) && !imageError;
    const status = getAvailabilityStatus();

    return (
        <motion.article
            className={styles.card}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4, delay: Math.min(index * 0.08, 0.3) }}
            whileHover={{ y: -6 }}
        >
            <Link href={`/products/${product._id}`} className={styles.link}>
                {/* Image Container */}
                <div className={styles.imageContainer}>
                    {hasImage && imageUrl ? (
                        <Image
                            src={imageUrl}
                            alt={product.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className={`${styles.productImage} ${imageLoaded ? styles.loaded : ''}`}
                            onLoad={() => setImageLoaded(true)}
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <div className={styles.imagePlaceholder} aria-hidden="true">
                            <svg viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="30" y="10" width="140" height="90" rx="4" fill="#1a1a24" stroke="#2a2a3d" strokeWidth="1" />
                                <rect x="35" y="15" width="130" height="80" rx="2" fill="#0a0a0f" />
                                <rect x="20" y="100" width="160" height="8" rx="2" fill="#1a1a24" stroke="#2a2a3d" strokeWidth="1" />
                                <rect x="80" y="103" width="40" height="2" rx="1" fill="#2a2a3d" />
                            </svg>
                        </div>
                    )}

                    {/* Category Badge */}
                    <span className={styles.categoryBadge}>{product.category}</span>

                    {/* Availability Badge */}
                    <span className={`${styles.availabilityBadge} ${styles[status]}`}>
                        {getAvailabilityText()}
                    </span>
                </div>

                {/* Product Info */}
                <div className={styles.info}>
                    <span className={styles.brand}>{product.brand}</span>
                    <h3 className={styles.name}>{product.name}</h3>

                    {/* Quick Specs */}
                    <div className={styles.specs}>
                        {quickSpecs.map((spec, idx) => (
                            <span key={idx} className={styles.spec}>
                                {spec}
                            </span>
                        ))}
                    </div>

                    {/* Price */}
                    <div className={styles.priceRow}>
                        <span className={styles.price}>{formatNaira(product.price)}</span>
                        <span className={styles.viewDetails}>View Details →</span>
                    </div>
                </div>
            </Link>
        </motion.article>
    );
}
