'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatNaira } from '@/types';
import styles from './ScrollShowcase.module.css';

if (typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
}

interface ScrollShowcaseProps {
    products: Array<{
        _id: string;
        name: string;
        brand: string;
        price: number;
    }>;
}

export default function ScrollShowcase({ products }: ScrollShowcaseProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const cardsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current || !titleRef.current || !cardsRef.current) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            gsap.to(titleRef.current, {
                y: -60,
                ease: 'none',
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1,
                },
            });

            const cards = cardsRef.current?.querySelectorAll(`.${styles.showcaseCard}`);
            if (cards && cards.length > 0) {
                gsap.fromTo(
                    cards,
                    { x: 60, opacity: 0 },
                    {
                        x: 0,
                        opacity: 1,
                        duration: 0.8,
                        stagger: 0.15,
                        ease: 'power3.out',
                        scrollTrigger: {
                            trigger: cardsRef.current,
                            start: 'top 85%',
                            toggleActions: 'play none none none',
                        },
                    }
                );
            }

            const floatElements = containerRef.current?.querySelectorAll(`.${styles.floatElement}`);
            floatElements?.forEach((el, i) => {
                gsap.to(el, {
                    y: gsap.utils.random(-30, 30),
                    x: gsap.utils.random(-20, 20),
                    rotation: gsap.utils.random(-10, 10),
                    duration: gsap.utils.random(3, 5),
                    repeat: -1,
                    yoyo: true,
                    ease: 'sine.inOut',
                    delay: i * 0.3,
                });
            });

            gsap.to(containerRef.current, {
                '--gradient-shift': '100%',
                ease: 'none',
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: 'top center',
                    end: 'bottom center',
                    scrub: 1,
                },
            });
        }, containerRef);

        return () => ctx.revert();
    }, [products]);

    if (products.length === 0) return null;

    return (
        <section className={styles.showcase} ref={containerRef}>
            <div className={`${styles.floatElement} ${styles.floatElement1}`} aria-hidden="true" />
            <div className={`${styles.floatElement} ${styles.floatElement2}`} aria-hidden="true" />
            <div className={`${styles.floatElement} ${styles.floatElement3}`} aria-hidden="true" />

            <div className={styles.container}>
                <h2 className={styles.title} ref={titleRef}>
                    <span className={styles.titleLine}>Curated</span>
                    <span className={styles.titleHighlight}>Flagships</span>
                </h2>

                <div className={styles.cardsWrapper} ref={cardsRef}>
                    {products.slice(0, 4).map((product, index) => (
                        <Link
                            key={product._id}
                            href={`/products/${product._id}`}
                            className={styles.showcaseCard}
                        >
                            <div className={styles.cardGlow} />
                            <span className={styles.cardIndex}>0{index + 1}</span>
                            <div className={styles.cardContent}>
                                <span className={styles.cardBrand}>{product.brand}</span>
                                <h3 className={styles.cardName}>{product.name}</h3>
                                <span className={styles.cardPrice}>{formatNaira(product.price)}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
