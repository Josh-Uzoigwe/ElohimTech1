'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { Header, Hero, ProductCard, WhatsAppButton, Footer, ScrollShowcase } from '@/components';
import { productsApi } from '@/lib/api';
import type { Product } from '@/types';
import styles from './page.module.css';

export default function HomePage() {
    const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState(false);

    const fetchFeatured = async () => {
        setLoading(true);
        setFetchError(false);
        try {
            const response = await productsApi.getFeatured();
            setFeaturedProducts(response.data);
        } catch (error) {
            console.error('Failed to fetch featured products:', error);
            setFetchError(true);
            setFeaturedProducts([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchFeatured();
    }, []);

    return (
        <>
            <Header />
            <main className={styles.main}>
                <Hero />

                {/* Featured Products Section */}
                <section className={styles.featuredSection} id="featured">
                    <div className={styles.container}>
                        <motion.div
                            className={styles.sectionHeader}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                        >
                            <div className={styles.sectionBadge}>
                                <Sparkles size={16} />
                                Featured Collection
                            </div>
                            <h2 className={styles.sectionTitle}>
                                Featured <span className={styles.gradientText}>Gadgets</span> Available Now
                            </h2>
                            <p className={styles.sectionDescription}>
                                Handpicked selection of top-tier devices with verified stock.
                                Every physical unit carries a unique tag for transparent ordering.
                            </p>
                        </motion.div>

                        {loading ? (
                            <div className={styles.loadingGrid}>
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className={styles.skeletonCard} />
                                ))}
                            </div>
                        ) : fetchError ? (
                            <div className={styles.emptyState}>
                                <p>Unable to reach the catalog server right now.</p>
                                <button type="button" className={styles.retryButton} onClick={fetchFeatured}>
                                    <RefreshCw size={16} />
                                    Try Again
                                </button>
                            </div>
                        ) : featuredProducts.length > 0 ? (
                            <div className={styles.productGrid}>
                                {featuredProducts.map((product, index) => (
                                    <ProductCard key={product._id} product={product} index={index} />
                                ))}
                            </div>
                        ) : (
                            <div className={styles.emptyState}>
                                <p>No featured products at the moment. Explore our full catalog below!</p>
                            </div>
                        )}

                        <motion.div
                            className={styles.viewAllWrapper}
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                        >
                            <Link href="/products" className={styles.viewAllButton}>
                                View All Products
                                <ArrowRight size={18} />
                            </Link>
                        </motion.div>
                    </div>
                </section>

                {/* Curated Showcase */}
                {featuredProducts.length > 0 && <ScrollShowcase products={featuredProducts} />}

                {/* How It Works Section */}
                <section className={styles.howItWorksSection}>
                    <div className={styles.container}>
                        <motion.div
                            className={styles.sectionHeader}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 className={styles.sectionTitle}>
                                How It <span className={styles.gradientText}>Works</span>
                            </h2>
                            <p className={styles.sectionDescription}>
                                Simple 3-step process to get your verified gadget
                            </p>
                        </motion.div>

                        <div className={styles.stepsGrid}>
                            {[
                                {
                                    step: '01',
                                    title: 'Browse & Select',
                                    desc: 'Explore our curated collection of laptops, phones, tablets, and accessories.',
                                },
                                {
                                    step: '02',
                                    title: 'Pick an Available Tag',
                                    desc: 'Select a specific 6-character unit tag with live stock status.',
                                },
                                {
                                    step: '03',
                                    title: 'Order & Receive Receipt',
                                    desc: 'Order directly via WhatsApp and get a verifiable digital receipt ID.',
                                },
                            ].map((item, index) => (
                                <motion.div
                                    key={item.step}
                                    className={styles.stepCard}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.15 }}
                                >
                                    <span className={styles.stepNumber}>{item.step}</span>
                                    <h3 className={styles.stepTitle}>{item.title}</h3>
                                    <p className={styles.stepDesc}>{item.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className={styles.ctaSection}>
                    <div className={styles.container}>
                        <motion.div
                            className={styles.ctaCard}
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                        >
                            <h2 className={styles.ctaTitle}>Ready to Order?</h2>
                            <p className={styles.ctaDescription}>
                                Chat with us on WhatsApp for instant assistance. We&apos;re happy to help you pick the right configuration.
                            </p>
                            <WhatsAppButton variant="primary" />
                            <p className={styles.ctaEmail}>
                                Or email us at <a href="mailto:elohimtech001@gmail.com">elohimtech001@gmail.com</a>
                            </p>
                        </motion.div>
                    </div>
                </section>
            </main>

            <Footer />
            <WhatsAppButton variant="floating" />
        </>
    );
}
